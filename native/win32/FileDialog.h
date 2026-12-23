#pragma once

#include <filesystem>
#include <optional>
#include <string>
#include <vector>

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>

namespace tassel {

struct FileDialogFilter {
    std::string name;
    std::string pattern;
};

std::optional<std::filesystem::path> openFileDialog(
    const std::string& title,
    const std::vector<FileDialogFilter>& filters,
    HWND owner = nullptr);

} // namespace tassel
