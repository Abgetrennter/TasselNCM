#include "core/ConfigStore.h"

#include <fstream>
#include <sstream>

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>

namespace tassel {

ConfigStore::ConfigStore(std::filesystem::path configFile)
    : configFile_(std::move(configFile)) {}

bool ConfigStore::load() {
    std::lock_guard<std::mutex> lock(mutex_);
    std::error_code ec;
    if (!std::filesystem::exists(configFile_, ec) || ec) {
        data_ = nlohmann::json::object();
        return true;
    }

    std::ifstream in(configFile_, std::ios::binary);
    if (!in.is_open()) {
        data_ = nlohmann::json::object();
        return false;
    }

    try {
        std::ostringstream buffer;
        buffer << in.rdbuf();
        auto parsed = nlohmann::json::parse(buffer.str());
        if (!parsed.is_object()) {
            data_ = nlohmann::json::object();
            return false;
        }
        data_ = std::move(parsed);
        return true;
    } catch (...) {
        data_ = nlohmann::json::object();
        return false;
    }
}

nlohmann::json ConfigStore::getAll() const {
    std::lock_guard<std::mutex> lock(mutex_);
    return data_;
}

nlohmann::json ConfigStore::getModule(const std::string& moduleId) const {
    std::lock_guard<std::mutex> lock(mutex_);
    const auto it = data_.find(moduleId);
    if (it == data_.end() || !it->is_object()) {
        return nlohmann::json::object();
    }
    return *it;
}

bool ConfigStore::setModule(const std::string& moduleId, const nlohmann::json& moduleConfig) {
    if (moduleId.empty() || !moduleConfig.is_object()) {
        return false;
    }
    std::lock_guard<std::mutex> lock(mutex_);
    if (!data_.is_object()) {
        data_ = nlohmann::json::object();
    }
    data_[moduleId] = moduleConfig;
    return saveAtomicLocked();
}

bool ConfigStore::saveAtomicLocked() const {
    std::error_code ec;
    if (configFile_.has_parent_path()) {
        std::filesystem::create_directories(configFile_.parent_path(), ec);
        if (ec) {
            return false;
        }
    }

    std::filesystem::path tmpFile = configFile_;
    tmpFile += L".tmp";

    const std::string serialized = data_.dump(2);
    {
        std::ofstream out(tmpFile, std::ios::binary | std::ios::trunc);
        if (!out.is_open()) {
            return false;
        }
        out.write(serialized.data(), static_cast<std::streamsize>(serialized.size()));
        out.flush();
        if (!out.good()) {
            return false;
        }
    }

    if (!MoveFileExW(tmpFile.c_str(), configFile_.c_str(),
                     MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)) {
        std::filesystem::remove(tmpFile, ec);
        return false;
    }
    return true;
}

} // namespace tassel
