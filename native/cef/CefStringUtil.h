#pragma once

#include <string>
#include <string_view>

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>

#include "include/internal/cef_string.h"
#include "core/Utf8.h"

namespace tassel::cef {

static_assert(sizeof(char16) == sizeof(wchar_t), "CEF UTF-16 char16 must match Windows wchar_t");

class CefStringView {
public:
    explicit CefStringView(std::wstring value)
        : storage_(std::move(value)),
          cefStr_{reinterpret_cast<char16*>(storage_.data()), storage_.size(), nullptr} {}

    static CefStringView fromUtf8(std::string_view utf8Value) {
        return CefStringView(utf8::toWide(utf8Value));
    }

    const cef_string_t* get() const noexcept { return &cefStr_; }

private:
    std::wstring storage_;
    cef_string_t cefStr_;
};

inline std::wstring borrowCefString(const cef_string_t* str) {
    if (!str || !str->str || str->length == 0) {
        return {};
    }
    return std::wstring(reinterpret_cast<const wchar_t*>(str->str), str->length);
}

inline std::wstring takeCefUserFreeString(cef_string_userfree_t ptr) {
    if (!ptr) {
        return {};
    }
    std::wstring result;
    if (ptr->str && ptr->length > 0) {
        result.assign(reinterpret_cast<const wchar_t*>(ptr->str), ptr->length);
    }

    using FreeFn = void (*)(cef_string_userfree_utf16_t);
    static FreeFn freeFn = []() -> FreeFn {
        HMODULE mod = GetModuleHandleW(L"libcef.dll");
        if (!mod) {
            return nullptr;
        }
        return reinterpret_cast<FreeFn>(GetProcAddress(mod, "cef_string_userfree_utf16_free"));
    }();
    if (freeFn) {
        freeFn(ptr);
    }
    return result;
}

} // namespace tassel::cef
