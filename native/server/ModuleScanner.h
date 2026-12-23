#pragma once

#include <filesystem>
#include <mutex>
#include <optional>
#include <string>
#include <string_view>
#include <unordered_map>
#include <vector>
#include <nlohmann/json.hpp>

namespace tassel {

struct ExternalModuleInfo {
    std::string id;
    std::string name;
    std::string version;
    std::string entry;
    std::string style;
    std::vector<std::string> pages;
    std::filesystem::path rootDir;
    bool isDev = false;

    nlohmann::json toJson() const;
};

class ModuleScanner {
public:
    explicit ModuleScanner(std::filesystem::path modulesDir);

    void scan(const std::vector<std::filesystem::path>& devModuleDirs = {});
    std::vector<ExternalModuleInfo> list() const;
    std::optional<std::filesystem::path> resolveModuleFile(
        const std::string& moduleId,
        std::string_view relativePath) const;

private:
    std::optional<ExternalModuleInfo> loadManifest(
        const std::filesystem::path& dir,
        bool isDev) const;

    std::filesystem::path modulesDir_;
    mutable std::mutex mutex_;
    std::unordered_map<std::string, ExternalModuleInfo> modules_;
};

} // namespace tassel
