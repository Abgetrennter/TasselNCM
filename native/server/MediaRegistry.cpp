#include "server/MediaRegistry.h"

#include <array>
#include <cstdint>

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>
#include <bcrypt.h>

namespace tassel {

std::string MediaRegistry::generateId() {
    static constexpr char kHex[] = "0123456789abcdef";
    std::array<unsigned char, 16> bytes{};
    if (BCryptGenRandom(nullptr, bytes.data(), static_cast<ULONG>(bytes.size()),
                        BCRYPT_USE_SYSTEM_PREFERRED_RNG) != 0) {
        return {};
    }
    std::string id;
    id.reserve(bytes.size() * 2);
    for (unsigned char b : bytes) {
        id.push_back(kHex[(b >> 4) & 0x0F]);
        id.push_back(kHex[b & 0x0F]);
    }
    return id;
}

std::optional<std::string> MediaRegistry::registerFile(const std::filesystem::path& filePath) {
    std::error_code ec;
    const auto canonical = std::filesystem::canonical(filePath, ec);
    if (ec || !std::filesystem::is_regular_file(canonical, ec) || ec) {
        return std::nullopt;
    }

    const std::string id = generateId();
    if (id.empty()) {
        return std::nullopt;
    }

    std::lock_guard<std::mutex> lock(mutex_);
    entries_[id] = canonical;
    return id;
}

std::optional<std::filesystem::path> MediaRegistry::resolve(const std::string& mediaId) const {
    std::lock_guard<std::mutex> lock(mutex_);
    const auto it = entries_.find(mediaId);
    if (it == entries_.end()) {
        return std::nullopt;
    }
    return it->second;
}

void MediaRegistry::clear() {
    std::lock_guard<std::mutex> lock(mutex_);
    entries_.clear();
}

} // namespace tassel
