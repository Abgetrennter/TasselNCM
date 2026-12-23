#include <httplib.h>

#include "server/LocalServer.h"
#include "core/ConfigStore.h"
#include "core/RollingLogger.h"
#include "core/Utf8.h"
#include "probe/FrontendClassifier.h"
#include "server/MediaRegistry.h"
#include "server/ModuleScanner.h"
#include "win32/FileDialog.h"
#include "win32/WindowManager.h"

#include <algorithm>
#include <array>
#include <cctype>
#include <cstdint>
#include <fstream>
#include <optional>
#include <sstream>
#include <vector>

#include <Windows.h>
#include <bcrypt.h>

namespace tassel {

namespace {
bool constantTimeEquals(std::string_view a, std::string_view b) noexcept {
    if (a.size() != b.size()) {
        return false;
    }
    unsigned char diff = 0;
    for (std::size_t i = 0; i < a.size(); ++i) {
        diff |= static_cast<unsigned char>(a[i] ^ b[i]);
    }
    return diff == 0;
}

void applyCorsHeaders(httplib::Response& res) {
    res.set_header("Access-Control-Allow-Origin", "*");
    res.set_header("Access-Control-Allow-Headers", "Content-Type, X-Tassel-Token, Range");
    res.set_header("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
    res.set_header("Access-Control-Expose-Headers", "Content-Range, Accept-Ranges, Content-Length");
}

void sendJson(httplib::Response& res, int status, const nlohmann::json& body) {
    applyCorsHeaders(res);
    res.status = status;
    res.set_content(body.dump(), "application/json; charset=utf-8");
}

bool readFileBinary(const std::filesystem::path& filePath, std::string& out) {
    std::ifstream in(filePath, std::ios::binary);
    if (!in.is_open()) {
        return false;
    }
    std::ostringstream buffer;
    buffer << in.rdbuf();
    out = buffer.str();
    return true;
}

std::string toLowerExtension(const std::filesystem::path& filePath) {
    std::string ext = filePath.extension().string();
    std::transform(ext.begin(), ext.end(), ext.begin(), [](unsigned char c) {
        return static_cast<char>(std::tolower(c));
    });
    return ext;
}

void streamFullFile(
    httplib::Response& res,
    const std::filesystem::path& filePath,
    const char* mime,
    std::uint64_t totalSize) {
    applyCorsHeaders(res);
    res.set_header("Accept-Ranges", "bytes");
    res.set_header("Cache-Control", "no-store");

    auto file = std::make_shared<std::ifstream>(filePath, std::ios::binary);
    if (!file->is_open()) {
        sendJson(res, 500, {{"error", "failed to open media file"}});
        return;
    }

    // cpp-httplib natively parses req.ranges and serves 206 Partial Content / Content-Range / 416
    // when given the full resource length via set_content_provider.
    res.set_content_provider(
        static_cast<std::size_t>(totalSize),
        mime,
        [file](std::size_t offset, std::size_t reqLen, httplib::DataSink& sink) {
            constexpr std::size_t kChunk = 64 * 1024;
            std::vector<char> buf(std::min(reqLen, kChunk));
            file->clear();
            file->seekg(static_cast<std::streamoff>(offset), std::ios::beg);
            if (!file->good()) {
                return false;
            }
            file->read(buf.data(), static_cast<std::streamsize>(buf.size()));
            const auto got = static_cast<std::size_t>(file->gcount());
            if (got == 0) {
                return false;
            }
            return sink.write(buf.data(), got);
        });
}
} // namespace

LocalServer::LocalServer(
    ServerMeta meta,
    ConfigStore& configStore,
    RollingLogger& logger,
    ProbeTracker& probeTracker,
    ModuleScanner& moduleScanner,
    MediaRegistry& mediaRegistry,
    WindowManager& windowManager)
    : meta_(std::move(meta)),
      configStore_(configStore),
      logger_(logger),
      probeTracker_(probeTracker),
      moduleScanner_(moduleScanner),
      mediaRegistry_(mediaRegistry),
      windowManager_(windowManager),
      token_(generateToken()) {}

LocalServer::~LocalServer() {
    stop();
}

std::string LocalServer::generateToken() {
    static constexpr char kHex[] = "0123456789abcdef";
    std::array<unsigned char, 32> bytes{};
    if (BCryptGenRandom(nullptr, bytes.data(), static_cast<ULONG>(bytes.size()),
                        BCRYPT_USE_SYSTEM_PREFERRED_RNG) != 0) {
        return {};
    }
    std::string out;
    out.reserve(bytes.size() * 2);
    for (unsigned char b : bytes) {
        out.push_back(kHex[(b >> 4) & 0x0F]);
        out.push_back(kHex[b & 0x0F]);
    }
    return out;
}

const char* LocalServer::guessMimeType(const std::filesystem::path& filePath) {
    const std::string ext = toLowerExtension(filePath);
    if (ext == ".js" || ext == ".mjs") return "text/javascript; charset=utf-8";
    if (ext == ".css") return "text/css; charset=utf-8";
    if (ext == ".json") return "application/json; charset=utf-8";
    if (ext == ".html") return "text/html; charset=utf-8";
    if (ext == ".svg") return "image/svg+xml";
    if (ext == ".png") return "image/png";
    if (ext == ".jpg" || ext == ".jpeg") return "image/jpeg";
    if (ext == ".webp") return "image/webp";
    if (ext == ".gif") return "image/gif";
    if (ext == ".avif") return "image/avif";
    if (ext == ".mp4" || ext == ".m4v") return "video/mp4";
    if (ext == ".webm") return "video/webm";
    if (ext == ".mov") return "video/quicktime";
    if (ext == ".woff2") return "font/woff2";
    return "application/octet-stream";
}

void LocalServer::registerRoutes() {
    auto& svr = *server_;

    svr.Options(R"(/.*)", [](const httplib::Request&, httplib::Response& res) {
        applyCorsHeaders(res);
        res.status = 204;
    });

    svr.set_pre_routing_handler([this](const httplib::Request& req, httplib::Response& res) {
        if (req.method == "OPTIONS") {
            return httplib::Server::HandlerResponse::Unhandled;
        }
        if (req.path.rfind("/api/", 0) == 0) {
            const std::string provided = req.get_header_value("X-Tassel-Token");
            if (!constantTimeEquals(provided, token_)) {
                sendJson(res, 401, {{"error", "unauthorized"}});
                return httplib::Server::HandlerResponse::Handled;
            }
        }
        return httplib::Server::HandlerResponse::Unhandled;
    });

    svr.Get("/api/meta", [this](const httplib::Request&, httplib::Response& res) {
        nlohmann::json body = {
            {"version", meta_.version},
            {"ncmVersion", meta_.ncmVersion},
            {"dataDir", utf8::fromWide(meta_.dataDir.wstring())},
            {"port", port_.load()},
            {"probe", probeTracker_.toJson()}
        };
        sendJson(res, 200, body);
    });

    svr.Get("/api/config", [this](const httplib::Request&, httplib::Response& res) {
        sendJson(res, 200, configStore_.getAll());
    });

    svr.Put(R"(/api/config/([A-Za-z0-9._-]+))",
            [this](const httplib::Request& req, httplib::Response& res) {
                const std::string moduleId = req.matches[1];
                try {
                    const auto parsed = nlohmann::json::parse(req.body);
                    if (!parsed.is_object()) {
                        sendJson(res, 400, {{"error", "config body must be a JSON object"}});
                        return;
                    }
                    if (!configStore_.setModule(moduleId, parsed)) {
                        sendJson(res, 500, {{"error", "failed to persist config"}});
                        return;
                    }
                    sendJson(res, 200, {{"ok", true}});
                } catch (...) {
                    sendJson(res, 400, {{"error", "invalid JSON"}});
                }
            });

    svr.Post("/api/window/corner", [this](const httplib::Request& req, httplib::Response& res) {
        try {
            const auto parsed = nlohmann::json::parse(req.body);
            const std::string modeStr = parsed.value("mode", std::string{});
            const auto mode = parseCornerMode(modeStr);
            if (!mode.has_value()) {
                sendJson(res, 400, {{"error", "invalid corner mode"}});
                return;
            }
            const int appliedCount = windowManager_.applyCorner(*mode);
            sendJson(res, 200, {
                {"ok", true},
                {"mode", std::string(toString(*mode))},
                {"appliedCount", appliedCount}
            });
        } catch (...) {
            sendJson(res, 400, {{"error", "invalid JSON"}});
        }
    });

    svr.Post("/api/dialog/open-file", [this](const httplib::Request& req, httplib::Response& res) {
        std::string title = "选择文件";
        std::vector<FileDialogFilter> filters;
        if (!req.body.empty()) {
            try {
                const auto parsed = nlohmann::json::parse(req.body);
                if (parsed.is_object()) {
                    title = parsed.value("title", title);
                    if (parsed.contains("filters") && parsed["filters"].is_array()) {
                        for (const auto& item : parsed["filters"]) {
                            if (item.is_object()) {
                                filters.push_back({
                                    item.value("name", std::string{}),
                                    item.value("pattern", std::string{})
                                });
                            }
                        }
                    }
                }
            } catch (...) {
                sendJson(res, 400, {{"error", "invalid JSON"}});
                return;
            }
        }

        const auto selected = openFileDialog(title, filters, nullptr);
        if (!selected.has_value()) {
            sendJson(res, 200, {{"cancelled", true}, {"path", ""}});
            return;
        }
        sendJson(res, 200, {
            {"cancelled", false},
            {"path", utf8::fromWide(selected->wstring())}
        });
    });

    svr.Post("/api/media/register", [this](const httplib::Request& req, httplib::Response& res) {
        try {
            const auto parsed = nlohmann::json::parse(req.body);
            const std::string rawPath = parsed.value("path", std::string{});
            if (rawPath.empty()) {
                sendJson(res, 400, {{"error", "path is required"}});
                return;
            }
            const auto mediaId = mediaRegistry_.registerFile(std::filesystem::path(utf8::toWide(rawPath)));
            if (!mediaId.has_value()) {
                sendJson(res, 404, {{"error", "file not found or not a regular file"}});
                return;
            }
            sendJson(res, 200, {
                {"id", *mediaId},
                {"url", "http://127.0.0.1:" + std::to_string(port_.load()) + "/media/" + *mediaId}
            });
        } catch (...) {
            sendJson(res, 400, {{"error", "invalid JSON"}});
        }
    });

    svr.Get(R"(/media/([0-9a-f]{32}))", [this](const httplib::Request& req, httplib::Response& res) {
        const std::string mediaId = req.matches[1];
        const auto filePath = mediaRegistry_.resolve(mediaId);
        if (!filePath.has_value()) {
            sendJson(res, 404, {{"error", "media not found"}});
            return;
        }

        std::error_code ec;
        const auto totalSize = static_cast<std::uint64_t>(std::filesystem::file_size(*filePath, ec));
        if (ec) {
            sendJson(res, 404, {{"error", "media unreadable"}});
            return;
        }

        streamFullFile(res, *filePath, guessMimeType(*filePath), totalSize);
    });

    svr.Post("/api/log", [this](const httplib::Request& req, httplib::Response& res) {
        try {
            const auto parsed = nlohmann::json::parse(req.body);
            const std::string level = parsed.value("level", std::string{"INFO"});
            const std::string tag = parsed.value("tag", std::string{"runtime"});
            const std::string message = parsed.value("message", std::string{});
            logger_.log(level, tag, message);
            sendJson(res, 200, {{"ok", true}});
        } catch (...) {
            sendJson(res, 400, {{"error", "invalid JSON"}});
        }
    });

    svr.Get("/api/modules", [this](const httplib::Request&, httplib::Response& res) {
        std::vector<std::filesystem::path> devDirs;
        const auto tasselCfg = configStore_.getModule("_tassel");
        if (tasselCfg.contains("devModules") && tasselCfg["devModules"].is_array()) {
            for (const auto& entry : tasselCfg["devModules"]) {
                if (entry.is_string()) {
                    devDirs.emplace_back(utf8::toWide(entry.get<std::string>()));
                }
            }
        }
        moduleScanner_.scan(devDirs);

        nlohmann::json list = nlohmann::json::array();
        for (const auto& mod : moduleScanner_.list()) {
            list.push_back(mod.toJson());
        }
        sendJson(res, 200, {{"modules", list}});
    });

    svr.Get(R"(/api/modules/([A-Za-z0-9._-]+)/(.+))",
            [this](const httplib::Request& req, httplib::Response& res) {
                const std::string moduleId = req.matches[1];
                const std::string relPath = req.matches[2];
                const auto resolved = moduleScanner_.resolveModuleFile(moduleId, relPath);
                if (!resolved.has_value()) {
                    sendJson(res, 404, {{"error", "module file not found"}});
                    return;
                }
                std::string content;
                if (!readFileBinary(*resolved, content)) {
                    sendJson(res, 500, {{"error", "failed to read module file"}});
                    return;
                }
                applyCorsHeaders(res);
                res.status = 200;
                res.set_content(std::move(content), guessMimeType(*resolved));
            });
}

bool LocalServer::start() {
    if (server_ || token_.empty()) {
        return false;
    }

    server_ = std::make_unique<httplib::Server>();
    registerRoutes();

    const int boundPort = server_->bind_to_any_port("127.0.0.1");
    if (boundPort <= 0) {
        server_.reset();
        return false;
    }
    port_.store(boundPort);

    thread_ = std::thread([this]() {
        server_->listen_after_bind();
    });
    return true;
}

void LocalServer::stop() {
    if (server_) {
        server_->stop();
    }
    if (thread_.joinable()) {
        thread_.join();
    }
    server_.reset();
    port_.store(0);
}

} // namespace tassel
