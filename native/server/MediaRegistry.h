#pragma once

#include <filesystem>
#include <mutex>
#include <optional>
#include <string>
#include <unordered_map>

namespace tassel {

class MediaRegistry {
public:
    std::optional<std::string> registerFile(const std::filesystem::path& filePath);
    std::optional<std::filesystem::path> resolve(const std::string& mediaId) const;
    void clear();

private:
    static std::string generateId();

    mutable std::mutex mutex_;
    std::unordered_map<std::string, std::filesystem::path> entries_;
};

} // namespace tassel
