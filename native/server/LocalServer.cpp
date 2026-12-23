#include <httplib.h>

#include "server/LocalServer.h"
#include "core/ConfigStore.h"
#include "core/RollingLogger.h"
#include "core/Utf8.h"
#include "probe/FrontendClassifier.h"
#include "server/ModuleScanner.h"

#include <algorithm>
#include <array>
#include <cctype>
#include <fstream>
#include <sstream>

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
    res.set_header("Access-Control-Allow-Headers", "Content-Type, X-Tassel-Token");
    res.set_header("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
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
} // namespace

LocalServer::LocalServer(
    ServerMeta meta,
    ConfigStore& configStore,
    RollingLogger& logger,
    ProbeTracker& probeTracker,
    ModuleScanner& moduleScanner)
    : meta_(std::move(meta)),
      configStore_(configStore),
      logger_(logger),
      probeTracker_(probeTracker),
      moduleScanner_(moduleScanner),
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
    if (ext == ".woff2") return "font/woff2";
    return "application/octet-stream";
}

void LocalServer::registerRoutes() {
    auto& svr = *server_;

    svr.Options(R"(/api/.*)", [](const httplib::Request&, httplib::Response& res) {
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
