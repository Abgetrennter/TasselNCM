#pragma once

#include <functional>
#include <string>

struct _cef_browser_t;
struct _cef_frame_t;

namespace tassel::cef {

struct HookCallbacks {
    std::function<void()> onBeforeCefInitialize;
    std::function<int()> resolveRemoteDebugPort;
    std::function<void(void* hwnd)> onWindowDiscovered;
    std::function<void(_cef_browser_t*, _cef_frame_t*, const std::string& url)> onMainFrameLoadStart;
    std::function<void(const std::string& url)> onResourceObserved;
};

bool installHooks(HookCallbacks callbacks);
void executeJavaScript(
    _cef_frame_t* frame,
    const std::string& utf8Script,
    const std::string& utf8ScriptUrl);

} // namespace tassel::cef
