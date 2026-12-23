#pragma once

#include <optional>
#include <string_view>
#include <vector>
#include <mutex>

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>

namespace tassel {

enum class CornerMode : DWORD {
    Default = 0,
    None = 1,
    Round = 2,
    RoundSmall = 3
};

std::optional<CornerMode> parseCornerMode(std::string_view value) noexcept;
std::string_view toString(CornerMode mode) noexcept;

class WindowManager {
public:
    void registerWindow(HWND childOrTop);
    std::vector<HWND> collectProcessTopWindows() const;
    int applyCorner(CornerMode mode) const;

private:
    mutable std::mutex mutex_;
    mutable std::vector<HWND> windows_;
};

} // namespace tassel
