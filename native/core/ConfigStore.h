#pragma once

#include <filesystem>
#include <mutex>
#include <string>
#include <nlohmann/json.hpp>

namespace tassel {

class ConfigStore {
public:
    explicit ConfigStore(std::filesystem::path configFile);

    bool load();
    nlohmann::json getAll() const;
    nlohmann::json getModule(const std::string& moduleId) const;
    bool setModule(const std::string& moduleId, const nlohmann::json& moduleConfig);

    const std::filesystem::path& path() const noexcept { return configFile_; }

private:
    bool saveAtomicLocked() const;

    std::filesystem::path configFile_;
    mutable std::mutex mutex_;
    nlohmann::json data_ = nlohmann::json::object();
};

} // namespace tassel
