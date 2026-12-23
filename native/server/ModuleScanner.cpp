#include "server/ModuleScanner.h"
#include "core/Utf8.h"

#include <algorithm>
#include <cctype>
#include <fstream>
#include <sstream>

namespace tassel {

namespace {
bool isValidModuleId(std::string_view id) noexcept {
    if (id.empty() || id.size() > 64) {
        return false;
    }
    return std::all_of(id.begin(), id.end(), [](unsigned char c) {
        return std::isalnum(c) || c == '-' || c == '_' || c == '.';
    });
}

bool isPathWithinRoot(const std::filesystem::path& root, const std::filesystem::path& candidate) {
    auto rootIt = root.begin();
    auto candIt = candidate.begin();
    for (; rootIt != root.end(); ++rootIt, ++candIt) {
        if (candIt == candidate.end()) {
            return false;
        }
        std::wstring a = rootIt->wstring();
        std::wstring b = candIt->wstring();
        std::transform(a.begin(), a.end(), a.begin(), ::towlower);
        std::transform(b.begin(), b.end(), b.begin(), ::towlower);
        if (a != b) {
            return false;
        }
    }
    return true;
}
} // namespace

nlohmann::json ExternalModuleInfo::toJson() const {
    return {
        {"id", id},
        {"name", name},
        {"version", version},
        {"entry", entry},
        {"style", style},
        {"pages", pages},
        {"isDev", isDev}
    };
}

ModuleScanner::ModuleScanner(std::filesystem::path modulesDir)
    : modulesDir_(std::move(modulesDir)) {}

std::optional<ExternalModuleInfo> ModuleScanner::loadManifest(
    const std::filesystem::path& dir,
    bool isDev) const {
    std::error_code ec;
    const auto canonicalRoot = std::filesystem::canonical(dir, ec);
    if (ec || !std::filesystem::is_directory(canonicalRoot, ec) || ec) {
        return std::nullopt;
    }

    const auto manifestPath = canonicalRoot / L"manifest.json";
    if (!std::filesystem::is_regular_file(manifestPath, ec) || ec) {
        return std::nullopt;
    }

    std::ifstream in(manifestPath, std::ios::binary);
    if (!in.is_open()) {
        return std::nullopt;
    }

    try {
        std::ostringstream buffer;
        buffer << in.rdbuf();
        const auto json = nlohmann::json::parse(buffer.str());
        if (!json.is_object()) {
            return std::nullopt;
        }

        ExternalModuleInfo info;
        info.id = json.value("id", std::string{});
        info.name = json.value("name", info.id);
        info.version = json.value("version", std::string{"0.0.0"});
        info.entry = json.value("entry", std::string{});
        info.style = json.value("style", std::string{});
        info.rootDir = canonicalRoot;
        info.isDev = isDev;

        if (!isValidModuleId(info.id) || info.entry.empty()) {
            return std::nullopt;
        }

        if (json.contains("pages") && json["pages"].is_array()) {
            for (const auto& page : json["pages"]) {
                if (page.is_string()) {
                    info.pages.push_back(page.get<std::string>());
                }
            }
        }
        if (info.pages.empty()) {
            info.pages.push_back("main");
        }
        return info;
    } catch (...) {
        return std::nullopt;
    }
}

void ModuleScanner::scan(const std::vector<std::filesystem::path>& devModuleDirs) {
    std::unordered_map<std::string, ExternalModuleInfo> next;
    std::error_code ec;

    if (std::filesystem::is_directory(modulesDir_, ec) && !ec) {
        for (const auto& entry : std::filesystem::directory_iterator(modulesDir_, ec)) {
            if (ec) {
                break;
            }
            if (!entry.is_directory(ec)) {
                continue;
            }
            if (auto info = loadManifest(entry.path(), false)) {
                next[info->id] = std::move(*info);
            }
        }
    }

    for (const auto& devDir : devModuleDirs) {
        if (auto info = loadManifest(devDir, true)) {
            next[info->id] = std::move(*info);
        }
    }

    std::lock_guard<std::mutex> lock(mutex_);
    modules_ = std::move(next);
}

std::vector<ExternalModuleInfo> ModuleScanner::list() const {
    std::lock_guard<std::mutex> lock(mutex_);
    std::vector<ExternalModuleInfo> out;
    out.reserve(modules_.size());
    for (const auto& [_, info] : modules_) {
        out.push_back(info);
    }
    std::sort(out.begin(), out.end(), [](const auto& a, const auto& b) {
        return a.id < b.id;
    });
    return out;
}

std::optional<std::filesystem::path> ModuleScanner::resolveModuleFile(
    const std::string& moduleId,
    std::string_view relativePath) const {
    if (relativePath.empty() || relativePath.find('\0') != std::string_view::npos) {
        return std::nullopt;
    }
    if (relativePath.front() == '/' || relativePath.front() == '\\') {
        return std::nullopt;
    }

    std::filesystem::path rootDir;
    {
        std::lock_guard<std::mutex> lock(mutex_);
        const auto it = modules_.find(moduleId);
        if (it == modules_.end()) {
            return std::nullopt;
        }
        rootDir = it->second.rootDir;
    }

    const std::filesystem::path relPath(utf8::toWide(relativePath));
    if (relPath.is_absolute() || relPath.has_root_name() || relPath.has_root_directory()) {
        return std::nullopt;
    }

    std::error_code ec;
    const auto canonicalFile = std::filesystem::canonical(rootDir / relPath, ec);
    if (ec || !std::filesystem::is_regular_file(canonicalFile, ec) || ec) {
        return std::nullopt;
    }
    if (!isPathWithinRoot(rootDir, canonicalFile)) {
        return std::nullopt;
    }
    return canonicalFile;
}

} // namespace tassel
