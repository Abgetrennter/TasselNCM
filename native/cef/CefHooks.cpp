#include "cef/CefHooks.h"
#include "cef/CefStringUtil.h"
#include "core/Utf8.h"

#include <mutex>
#include <string>

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>
#include <detours/detours.h>

#include "include/capi/cef_app_capi.h"
#include "include/capi/cef_browser_capi.h"
#include "include/capi/cef_client_capi.h"
#include "include/capi/cef_command_line_capi.h"
#include "include/capi/cef_frame_capi.h"
#include "include/capi/cef_keyboard_handler_capi.h"
#include "include/capi/cef_load_handler_capi.h"
#include "include/capi/cef_scheme_capi.h"

namespace tassel::cef {

namespace {

HookCallbacks g_callbacks;
std::once_flag g_initOnce;
std::mutex g_clientMutex;
_cef_client_t* g_lastClient = nullptr;

using CefInitializeFn = int (*)(
    const struct _cef_main_args_t*,
    const struct _cef_settings_t*,
    cef_app_t*,
    void*);
using CefCreateBrowserSyncFn = cef_browser_t* (*)(
    const cef_window_info_t*,
    struct _cef_client_t*,
    const cef_string_t*,
    const struct _cef_browser_settings_t*,
    struct _cef_dictionary_value_t*,
    struct _cef_request_context_t*);
using CefRegisterSchemeHandlerFactoryFn = int (*)(
    const cef_string_t*,
    const cef_string_t*,
    cef_scheme_handler_factory_t*);

using OnBeforeCommandLineFn = void (CEF_CALLBACK *)(
    struct _cef_app_t*,
    const cef_string_t*,
    struct _cef_command_line_t*);
using GetLoadHandlerFn = struct _cef_load_handler_t* (CEF_CALLBACK *)(struct _cef_client_t*);
using GetKeyboardHandlerFn = struct _cef_keyboard_handler_t* (CEF_CALLBACK *)(struct _cef_client_t*);
using OnLoadStartFn = void (CEF_CALLBACK *)(
    struct _cef_load_handler_t*,
    struct _cef_browser_t*,
    struct _cef_frame_t*,
    cef_transition_type_t);
using OnLoadErrorFn = void (CEF_CALLBACK *)(
    struct _cef_load_handler_t*,
    struct _cef_browser_t*,
    struct _cef_frame_t*,
    cef_errorcode_t,
    const cef_string_t*,
    const cef_string_t*);
using OnKeyEventFn = int (CEF_CALLBACK *)(
    struct _cef_keyboard_handler_t*,
    struct _cef_browser_t*,
    const struct _cef_key_event_t*,
    cef_event_handle_t);
using SchemeCreateFn = struct _cef_resource_handler_t* (CEF_CALLBACK *)(
    struct _cef_scheme_handler_factory_t*,
    struct _cef_browser_t*,
    struct _cef_frame_t*,
    const cef_string_t*,
    struct _cef_request_t*);

PVOID g_origCefInitialize = nullptr;
PVOID g_origCreateBrowserSync = nullptr;
PVOID g_origRegisterSchemeFactory = nullptr;

OnBeforeCommandLineFn g_origOnBeforeCmdLine = nullptr;
GetLoadHandlerFn g_origGetLoadHandler = nullptr;
GetKeyboardHandlerFn g_origGetKeyboardHandler = nullptr;
OnLoadStartFn g_origOnLoadStart = nullptr;
OnLoadErrorFn g_origOnLoadError = nullptr;
OnKeyEventFn g_origOnKeyEvent = nullptr;
SchemeCreateFn g_origSchemeCreate = nullptr;

void CEF_CALLBACK hookOnBeforeCommandLineProcessing(
    struct _cef_app_t* self,
    const cef_string_t* processType,
    struct _cef_command_line_t* commandLine) {
    if (commandLine && commandLine->append_switch) {
        const CefStringView disableWebSec(L"disable-web-security");
        commandLine->append_switch(commandLine, disableWebSec.get());
    }
    if (g_origOnBeforeCmdLine) {
        g_origOnBeforeCmdLine(self, processType, commandLine);
    }
}

void CEF_CALLBACK hookOnLoadStart(
    struct _cef_load_handler_t* self,
    struct _cef_browser_t* browser,
    struct _cef_frame_t* frame,
    cef_transition_type_t transitionType) {
    if (frame && frame->is_main && frame->is_valid && frame->get_url &&
        frame->is_main(frame) && frame->is_valid(frame)) {
        if (browser && browser->get_host && g_callbacks.onWindowDiscovered) {
            if (cef_browser_host_t* host = browser->get_host(browser)) {
                if (host->get_window_handle) {
                    if (HWND hwnd = host->get_window_handle(host)) {
                        g_callbacks.onWindowDiscovered(hwnd);
                    }
                }
            }
        }
        const std::wstring urlW = takeCefUserFreeString(frame->get_url(frame));
        const std::string url = utf8::fromWide(urlW);
        if (g_callbacks.onMainFrameLoadStart) {
            g_callbacks.onMainFrameLoadStart(browser, frame, url);
        }
    }
    if (g_origOnLoadStart) {
        g_origOnLoadStart(self, browser, frame, transitionType);
    }
}

void CEF_CALLBACK hookOnLoadError(
    struct _cef_load_handler_t* self,
    struct _cef_browser_t* browser,
    struct _cef_frame_t* frame,
    cef_errorcode_t errorCode,
    const cef_string_t* errorText,
    const cef_string_t* failedUrl) {
    if (frame) {
        executeJavaScript(
            frame,
            R"(if (location.href === "chrome-error://chromewebdata/") location.href = "orpheus://orpheus/pub/app.html";)",
            "tassel://internal/recover_white_screen.js");
    }
    if (g_origOnLoadError) {
        g_origOnLoadError(self, browser, frame, errorCode, errorText, failedUrl);
    }
}

void toggleDevTools(_cef_browser_t* browser) {
    if (!browser || !browser->get_host) {
        return;
    }
    cef_browser_host_t* host = browser->get_host(browser);
    if (!host) {
        return;
    }

    if (browser->get_focused_frame) {
        cef_frame_t* focused = browser->get_focused_frame(browser);
        if (focused && focused->get_url) {
            const std::wstring focusedUrl = takeCefUserFreeString(focused->get_url(focused));
            if (focusedUrl.rfind(L"devtools://", 0) == 0 && host->close_browser) {
                host->close_browser(host, 0);
                return;
            }
        }
    }

    const int browserId = browser->get_identifier ? browser->get_identifier(browser) : 0;
    const std::wstring title = L"TasselNCM DevTools #" + std::to_wstring(browserId);

    if (host->has_dev_tools && host->has_dev_tools(host)) {
        if (HWND existing = FindWindowW(nullptr, title.c_str())) {
            DestroyWindow(existing);
        }
        return;
    }

    _cef_client_t* client = nullptr;
    {
        std::lock_guard<std::mutex> lock(g_clientMutex);
        client = g_lastClient;
    }
    if (!host->show_dev_tools || !client) {
        return;
    }

    cef_window_info_t windowInfo{};
    windowInfo.style = WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN | WS_CLIPSIBLINGS | WS_VISIBLE;
    windowInfo.x = CW_USEDEFAULT;
    windowInfo.y = CW_USEDEFAULT;
    windowInfo.width = 1024;
    windowInfo.height = 720;

    const CefStringView titleView(title);
    windowInfo.window_name = *titleView.get();

    cef_browser_settings_t settings{};
    settings.size = sizeof(cef_browser_settings_t);

    cef_point_t inspectAt{};
    host->show_dev_tools(host, &windowInfo, client, &settings, &inspectAt);
}

int CEF_CALLBACK hookOnKeyEvent(
    struct _cef_keyboard_handler_t* self,
    struct _cef_browser_t* browser,
    const struct _cef_key_event_t* event,
    cef_event_handle_t osEvent) {
    if (event && event->type == KEYEVENT_KEYUP && event->windows_key_code == VK_F12) {
        toggleDevTools(browser);
    }
    if (g_origOnKeyEvent) {
        return g_origOnKeyEvent(self, browser, event, osEvent);
    }
    return 0;
}

struct _cef_load_handler_t* CEF_CALLBACK hookGetLoadHandler(struct _cef_client_t* self) {
    auto* handler = g_origGetLoadHandler ? g_origGetLoadHandler(self) : nullptr;
    if (handler) {
        if (handler->on_load_start != hookOnLoadStart) {
            g_origOnLoadStart = handler->on_load_start;
            handler->on_load_start = hookOnLoadStart;
        }
        if (handler->on_load_error != hookOnLoadError) {
            g_origOnLoadError = handler->on_load_error;
            handler->on_load_error = hookOnLoadError;
        }
    }
    return handler;
}

struct _cef_keyboard_handler_t* CEF_CALLBACK hookGetKeyboardHandler(struct _cef_client_t* self) {
    auto* handler = g_origGetKeyboardHandler ? g_origGetKeyboardHandler(self) : nullptr;
    if (handler && handler->on_key_event != hookOnKeyEvent) {
        g_origOnKeyEvent = handler->on_key_event;
        handler->on_key_event = hookOnKeyEvent;
    }
    return handler;
}

struct _cef_resource_handler_t* CEF_CALLBACK hookSchemeCreate(
    struct _cef_scheme_handler_factory_t* self,
    struct _cef_browser_t* browser,
    struct _cef_frame_t* frame,
    const cef_string_t* schemeName,
    struct _cef_request_t* request) {
    if (request && request->get_url && g_callbacks.onResourceObserved) {
        const std::wstring urlW = takeCefUserFreeString(request->get_url(request));
        if (!urlW.empty()) {
            g_callbacks.onResourceObserved(utf8::fromWide(urlW));
        }
    }
    return g_origSchemeCreate
        ? g_origSchemeCreate(self, browser, frame, schemeName, request)
        : nullptr;
}

int hookCefInitialize(
    const struct _cef_main_args_t* args,
    const struct _cef_settings_t* settings,
    cef_app_t* application,
    void* windowsSandboxInfo) {
    std::call_once(g_initOnce, []() {
        if (g_callbacks.onBeforeCefInitialize) {
            g_callbacks.onBeforeCefInitialize();
        }
    });

    if (application && application->on_before_command_line_processing != hookOnBeforeCommandLineProcessing) {
        g_origOnBeforeCmdLine = application->on_before_command_line_processing;
        application->on_before_command_line_processing = hookOnBeforeCommandLineProcessing;
    }

    if (settings && g_callbacks.resolveRemoteDebugPort) {
        const int debugPort = g_callbacks.resolveRemoteDebugPort();
        if (debugPort >= 1024 && debugPort <= 65535) {
            cef_settings_t patchedSettings = *settings;
            patchedSettings.remote_debugging_port = debugPort;
            return reinterpret_cast<CefInitializeFn>(g_origCefInitialize)(
                args, &patchedSettings, application, windowsSandboxInfo);
        }
    }

    return reinterpret_cast<CefInitializeFn>(g_origCefInitialize)(
        args, settings, application, windowsSandboxInfo);
}

cef_browser_t* hookCreateBrowserSync(
    const cef_window_info_t* windowInfo,
    struct _cef_client_t* client,
    const cef_string_t* url,
    const struct _cef_browser_settings_t* settings,
    struct _cef_dictionary_value_t* extraInfo,
    struct _cef_request_context_t* requestContext) {
    if (client) {
        {
            std::lock_guard<std::mutex> lock(g_clientMutex);
            g_lastClient = client;
        }
        if (client->get_load_handler != hookGetLoadHandler) {
            g_origGetLoadHandler = client->get_load_handler;
            client->get_load_handler = hookGetLoadHandler;
        }
        if (client->get_keyboard_handler != hookGetKeyboardHandler) {
            g_origGetKeyboardHandler = client->get_keyboard_handler;
            client->get_keyboard_handler = hookGetKeyboardHandler;
        }
    }

    return reinterpret_cast<CefCreateBrowserSyncFn>(g_origCreateBrowserSync)(
        windowInfo, client, url, settings, extraInfo, requestContext);
}

int hookRegisterSchemeHandlerFactory(
    const cef_string_t* schemeName,
    const cef_string_t* domainName,
    cef_scheme_handler_factory_t* factory) {
    if (factory && factory->create != hookSchemeCreate) {
        g_origSchemeCreate = factory->create;
        factory->create = hookSchemeCreate;
    }
    return reinterpret_cast<CefRegisterSchemeHandlerFactoryFn>(g_origRegisterSchemeFactory)(
        schemeName, domainName, factory);
}

} // namespace

bool installHooks(HookCallbacks callbacks) {
    g_callbacks = std::move(callbacks);

    g_origCefInitialize = DetourFindFunction("libcef.dll", "cef_initialize");
    g_origCreateBrowserSync = DetourFindFunction("libcef.dll", "cef_browser_host_create_browser_sync");
    g_origRegisterSchemeFactory = DetourFindFunction("libcef.dll", "cef_register_scheme_handler_factory");

    if (!g_origCefInitialize || !g_origCreateBrowserSync) {
        return false;
    }

    DetourTransactionBegin();
    DetourUpdateThread(GetCurrentThread());

    DetourAttach(&g_origCefInitialize, hookCefInitialize);
    DetourAttach(&g_origCreateBrowserSync, hookCreateBrowserSync);
    if (g_origRegisterSchemeFactory) {
        DetourAttach(&g_origRegisterSchemeFactory, hookRegisterSchemeHandlerFactory);
    }

    return DetourTransactionCommit() == NO_ERROR;
}

void executeJavaScript(
    _cef_frame_t* frame,
    const std::string& utf8Script,
    const std::string& utf8ScriptUrl) {
    if (!frame || !frame->execute_java_script) {
        return;
    }
    const CefStringView script = CefStringView::fromUtf8(utf8Script);
    const CefStringView scriptUrl = CefStringView::fromUtf8(utf8ScriptUrl);
    frame->execute_java_script(frame, script.get(), scriptUrl.get(), 0);
}

} // namespace tassel::cef
