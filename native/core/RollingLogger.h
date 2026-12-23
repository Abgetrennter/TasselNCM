#pragma once

#include <cstdint>
#include <filesystem>
#include <mutex>
#include <string_view>

namespace tassel {

class RollingLogger {
public:
    static constexpr std::uintmax_t kDefaultMaxBytes = 2u * 1024u * 1024u;

    explicit RollingLogger(std::filesystem::path logFile, std::uintmax_t maxBytes = kDefaultMaxBytes);

    void log(std::string_view level, std::string_view tag, std::string_view message);
    void info(std::string_view tag, std::string_view message) { log("INFO", tag, message); }
    void warn(std::string_view tag, std::string_view message) { log("WARN", tag, message); }
    void error(std::string_view tag, std::string_view message) { log("ERROR", tag, message); }

    const std::filesystem::path& path() const noexcept { return logFile_; }

private:
    void rotateIfNeededLocked(std::size_t incomingBytes);

    std::filesystem::path logFile_;
    std::uintmax_t maxBytes_;
    std::mutex mutex_;
};

} // namespace tassel
