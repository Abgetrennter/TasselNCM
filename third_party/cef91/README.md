# CEF 91.2.2 Minimal C API Headers (Read-Only)

- Version: `91.2.2+g2a439b6+chromium-91.0.4472.169`
- Source: official CEF `91.2.2+g2a439b6+chromium-91.0.4472.169` C API headers (`include/{base,capi,internal}` plus top-level `cef_version.h`, `cef_api_hash.h`, `cef_config.h`), redistributed under the BSD-3-Clause license.
- Policy: strictly read-only vendor headers. Do NOT add `libcef_x64.lib` or C++ wrapper headers here; TasselNCM uses pure C API structs and resolves `cef_string_userfree_utf16_free` dynamically from `libcef.dll` at runtime.
