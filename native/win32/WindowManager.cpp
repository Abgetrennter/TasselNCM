#include "win32/WindowManager.h"

#include <algorithm>
#include <dwmapi.h>

namespace tassel {

namespace {
constexpr DWORD kDwmwaWindowCornerPreference = 33;

BOOL CALLBACK enumProcessWindowsProc(HWND hwnd, LPARAM lParam) {
    DWORD pid = 0;
    GetWindowThreadProcessId(hwnd, &pid);
    if (pid != GetCurrentProcessId()) {
        return TRUE;
    }
    if (!IsWindowVisible(hwnd)) {
        return TRUE;
    }
    if (GetWindow(hwnd, GW_OWNER) != nullptr) {
        return TRUE;
    }
    auto* list = reinterpret_cast<std::vector<HWND>*>(lParam);
    if (std::find(list->begin(), list->end(), hwnd) == list->end()) {
        list->push_back(hwnd);
    }
    return TRUE;
}
} // namespace

std::optional<CornerMode> parseCornerMode(std::string_view value) noexcept {
    if (value == "default") return CornerMode::Default;
    if (value == "none") return CornerMode::None;
    if (value == "round") return CornerMode::Round;
    if (value == "roundSmall") return CornerMode::RoundSmall;
    return std::nullopt;
}

std::string_view toString(CornerMode mode) noexcept {
    switch (mode) {
        case CornerMode::None: return "none";
        case CornerMode::Round: return "round";
        case CornerMode::RoundSmall: return "roundSmall";
        case CornerMode::Default:
        default: return "default";
    }
}

void WindowManager::registerWindow(HWND childOrTop) {
    if (!childOrTop) {
        return;
    }
    HWND root = GetAncestor(childOrTop, GA_ROOT);
    if (!root) {
        root = childOrTop;
    }

    std::lock_guard<std::mutex> lock(mutex_);
    windows_.erase(
        std::remove_if(windows_.begin(), windows_.end(), [](HWND h) { return !IsWindow(h); }),
        windows_.end());
    if (std::find(windows_.begin(), windows_.end(), root) == windows_.end()) {
        windows_.push_back(root);
    }
}

std::vector<HWND> WindowManager::collectProcessTopWindows() const {
    std::vector<HWND> out;
    {
        std::lock_guard<std::mutex> lock(mutex_);
        windows_.erase(
            std::remove_if(windows_.begin(), windows_.end(), [](HWND h) { return !IsWindow(h); }),
            windows_.end());
        out = windows_;
    }
    EnumWindows(enumProcessWindowsProc, reinterpret_cast<LPARAM>(&out));
    return out;
}

int WindowManager::applyCorner(CornerMode mode) const {
    const DWORD pref = static_cast<DWORD>(mode);
    int applied = 0;
    for (HWND hwnd : collectProcessTopWindows()) {
        if (!IsWindow(hwnd)) {
            continue;
        }
        const HRESULT hr = DwmSetWindowAttribute(
            hwnd, kDwmwaWindowCornerPreference, &pref, sizeof(pref));
        if (SUCCEEDED(hr)) {
            ++applied;
        }
    }
    return applied;
}

} // namespace tassel
