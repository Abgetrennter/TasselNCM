#include "core/DataDir.h"
#include "core/Utf8.h"

#include <ShlObj.h>
#include <KnownFolders.h>
#include <memory>
#include <stdexcept>
#include <string>

namespace tassel {

namespace {
struct CoTaskMemDeleter {
    void operator()(wchar_t* ptr) const noexcept {
        if (ptr) {
            CoTaskMemFree(ptr);
        }
    }
};

std::wstring readEnvVar(const wchar_t* name) {
    const DWORD needed = GetEnvironmentVariableW(name, nullptr, 0);
    if (needed == 0) {
        return {};
    }
    std::wstring value(static_cast<size_t>(needed - 1), L'\0');
    GetEnvironmentVariableW(name, value.data(), needed);
    return value;
}
} // namespace

bool isBareDriveRoot(const std::filesystem::path& path) {
    return path.has_root_path() && !path.has_relative_path();
}

std::filesystem::path resolveDataDir() {
    const std::wstring overrideDir = readEnvVar(L"TASSEL_DATA_DIR");
    std::filesystem::path resolved;
    if (!overrideDir.empty()) {
        resolved = std::filesystem::path(overrideDir);
    } else {
        PWSTR rawLocalAppData = nullptr;
        const HRESULT hr = SHGetKnownFolderPath(FOLDERID_LocalAppData, 0, nullptr, &rawLocalAppData);
        std::unique_ptr<wchar_t, CoTaskMemDeleter> guard(rawLocalAppData);
        if (FAILED(hr) || !rawLocalAppData) {
            throw std::runtime_error("Failed to resolve FOLDERID_LocalAppData");
        }
        resolved = std::filesystem::path(rawLocalAppData) / L"TasselNCM";
    }

    resolved = resolved.lexically_normal();
    if (isBareDriveRoot(resolved)) {
        throw std::runtime_error("TasselNCM data directory must not be a bare drive root");
    }
    return resolved;
}

bool ensureDataDirLayout(const std::filesystem::path& root) {
    if (root.empty() || isBareDriveRoot(root)) {
        return false;
    }
    std::error_code ec;
    std::filesystem::create_directories(root, ec);
    if (ec) {
        return false;
    }
    std::filesystem::create_directories(root / L"modules", ec);
    return !ec;
}

} // namespace tassel
