#pragma once

#include <filesystem>

namespace tassel {

std::filesystem::path resolveDataDir();
bool ensureDataDirLayout(const std::filesystem::path& root);
bool isBareDriveRoot(const std::filesystem::path& path);

} // namespace tassel
