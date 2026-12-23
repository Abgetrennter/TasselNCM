#include "core/RollingLogger.h"

#include <chrono>
#include <ctime>
#include <fstream>
#include <iomanip>
#include <sstream>

namespace tassel {

namespace {
std::string formatTimestampNow() {
    using namespace std::chrono;
    const auto now = system_clock::now();
    const auto ms = duration_cast<milliseconds>(now.time_since_epoch()) % 1000;
    const std::time_t tt = system_clock::to_time_t(now);
    std::tm localTm{};
    localtime_s(&localTm, &tt);

    std::ostringstream oss;
    oss << std::put_time(&localTm, "%Y-%m-%d %H:%M:%S")
        << '.' << std::setw(3) << std::setfill('0') << ms.count();
    return oss.str();
}
} // namespace

RollingLogger::RollingLogger(std::filesystem::path logFile, std::uintmax_t maxBytes)
    : logFile_(std::move(logFile)), maxBytes_(maxBytes > 0 ? maxBytes : kDefaultMaxBytes) {}

void RollingLogger::rotateIfNeededLocked(std::size_t incomingBytes) {
    std::error_code ec;
    if (!std::filesystem::exists(logFile_, ec) || ec) {
        return;
    }
    const auto currentSize = std::filesystem::file_size(logFile_, ec);
    if (ec) {
        return;
    }
    if (currentSize + incomingBytes <= maxBytes_) {
        return;
    }

    std::filesystem::path backupPath = logFile_;
    backupPath += L".1";
    std::filesystem::remove(backupPath, ec);
    ec.clear();
    std::filesystem::rename(logFile_, backupPath, ec);
}

void RollingLogger::log(std::string_view level, std::string_view tag, std::string_view message) {
    std::ostringstream oss;
    oss << '[' << formatTimestampNow() << "] [" << level << "] [" << tag << "] " << message << '\n';
    const std::string line = oss.str();

    std::lock_guard<std::mutex> lock(mutex_);
    std::error_code ec;
    if (logFile_.has_parent_path()) {
        std::filesystem::create_directories(logFile_.parent_path(), ec);
    }
    rotateIfNeededLocked(line.size());

    std::ofstream out(logFile_, std::ios::binary | std::ios::app);
    if (!out.is_open()) {
        return;
    }
    out.write(line.data(), static_cast<std::streamsize>(line.size()));
    out.flush();
}

} // namespace tassel
