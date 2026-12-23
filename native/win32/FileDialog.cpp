#include "win32/FileDialog.h"
#include "core/Utf8.h"

#include <commdlg.h>
#include <array>

namespace tassel {

namespace {
std::wstring buildFilterBuffer(const std::vector<FileDialogFilter>& filters) {
    std::wstring buf;
    if (filters.empty()) {
        buf.append(L"All Files (*.*)");
        buf.push_back(L'\0');
        buf.append(L"*.*");
        buf.push_back(L'\0');
    } else {
        for (const auto& f : filters) {
            if (f.name.empty() || f.pattern.empty()) {
                continue;
            }
            buf.append(utf8::toWide(f.name));
            buf.push_back(L'\0');
            buf.append(utf8::toWide(f.pattern));
            buf.push_back(L'\0');
        }
        if (buf.empty()) {
            buf.append(L"All Files (*.*)");
            buf.push_back(L'\0');
            buf.append(L"*.*");
            buf.push_back(L'\0');
        }
    }
    buf.push_back(L'\0');
    return buf;
}
} // namespace

std::optional<std::filesystem::path> openFileDialog(
    const std::string& title,
    const std::vector<FileDialogFilter>& filters,
    HWND owner) {
    std::array<wchar_t, 4096> fileBuf{};
    const std::wstring filterBuf = buildFilterBuffer(filters);
    const std::wstring titleW = utf8::toWide(title);

    OPENFILENAMEW ofn{};
    ofn.lStructSize = sizeof(ofn);
    ofn.hwndOwner = owner;
    ofn.lpstrFilter = filterBuf.c_str();
    ofn.lpstrFile = fileBuf.data();
    ofn.nMaxFile = static_cast<DWORD>(fileBuf.size());
    ofn.nFilterIndex = 1;
    ofn.lpstrTitle = titleW.empty() ? nullptr : titleW.c_str();
    ofn.Flags = OFN_PATHMUSTEXIST | OFN_FILEMUSTEXIST | OFN_EXPLORER | OFN_NOCHANGEDIR;

    if (!GetOpenFileNameW(&ofn)) {
        return std::nullopt;
    }
    return std::filesystem::path(fileBuf.data());
}

} // namespace tassel
