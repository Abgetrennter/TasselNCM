#include "core/App.h"
#include "cef/CefHooks.h"
#include "core/ConfigStore.h"
#include "core/DataDir.h"
#include "core/RollingLogger.h"
#include "core/Utf8.h"
#include "generated/runtime_bundle.h"
#include "server/LocalServer.h"
#include "server/MediaRegistry.h"
#include "server/ModuleScanner.h"
#include "win32/WindowManager.h"

#include <vector>
#include <nlohmann/json.hpp>

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>

namespace tassel {

App& App::instance() {
    static App app;
    return app;
}

App::~App() {
    if (localServer_) {
        localServer_->stop();
    }
}

std::string App::queryHostVersion() {
    wchar_t exePath[MAX_PATH]{};
    const DWORD len = GetModuleFileNameW(nullptr, exePath, MAX_PATH);
    if (len == 0 || len >= MAX_PATH) {
        return "unknown";
    }
    DWORD dummy = 0;
    const DWORD infoSize = GetFileVersionInfoSizeW(exePath, &dummy);
    if (infoSize == 0) {
        return "unknown";
    }
    std::vector<BYTE> buffer(infoSize);
    if (!GetFileVersionInfoW(exePath, 0, infoSize, buffer.data())) {
        return "unknown";
    }
    VS_FIXEDFILEINFO* fileInfo = nullptr;
    UINT fileInfoLen = 0;
    if (!VerQueryValueW(buffer.data(), L"\\", reinterpret_cast<LPVOID*>(&fileInfo), &fileInfoLen) ||
        !fileInfo) {
        return "unknown";
    }
    return std::to_string(HIWORD(fileInfo->dwFileVersionMS)) + "." +
           std::to_string(LOWORD(fileInfo->dwFileVersionMS)) + "." +
           std::to_string(HIWORD(fileInfo->dwFileVersionLS)) + "." +
           std::to_string(LOWORD(fileInfo->dwFileVersionLS));
}

void App::installEarlyHooks() {
    bool expected = false;
    if (!hooksInstalled_.compare_exchange_strong(expected, true)) {
        return;
    }

    cef::HookCallbacks callbacks;
    callbacks.onBeforeCefInitialize = [this]() { initializeRuntime(); };
    callbacks.resolveRemoteDebugPort = [this]() { return resolveRemoteDebugPort(); };
    callbacks.onWindowDiscovered = [this](void* hwnd) {
        if (windowManager_) {
            windowManager_->registerWindow(reinterpret_cast<HWND>(hwnd));
        }
    };
    callbacks.onMainFrameLoadStart = [this](_cef_browser_t* browser, _cef_frame_t* frame, const std::string& url) {
        onMainFrameLoadStart(browser, frame, url);
    };
    callbacks.onResourceObserved = [this](const std::string& url) {
        onResourceObserved(url);
    };

    if (!cef::installHooks(std::move(callbacks))) {
        hooksInstalled_.store(false);
    }
}

void App::initializeRuntime() {
    bool expected = false;
    if (!runtimeReady_.compare_exchange_strong(expected, true)) {
        return;
    }

    try {
        dataDir_ = resolveDataDir();
        if (!ensureDataDirLayout(dataDir_)) {
            return;
        }
        ncmVersion_ = queryHostVersion();

        logger_ = std::make_unique<RollingLogger>(dataDir_ / L"tassel.log");
        configStore_ = std::make_unique<ConfigStore>(dataDir_ / L"config.json");
        configStore_->load();

        mediaRegistry_ = std::make_unique<MediaRegistry>();
        moduleScanner_ = std::make_unique<ModuleScanner>(dataDir_ / L"modules");
        windowManager_ = std::make_unique<WindowManager>();

        std::vector<std::filesystem::path> devDirs;
        const auto tasselCfg = configStore_->getModule("_tassel");
        if (tasselCfg.contains("devModules") && tasselCfg["devModules"].is_array()) {
            for (const auto& entry : tasselCfg["devModules"]) {
                if (entry.is_string()) {
                    devDirs.emplace_back(utf8::toWide(entry.get<std::string>()));
                }
            }
        }
        moduleScanner_->scan(devDirs);

        ServerMeta meta{
            kVersion,
            ncmVersion_,
            dataDir_
        };
        localServer_ = std::make_unique<LocalServer>(
            std::move(meta), *configStore_, *logger_, probeTracker_, *moduleScanner_,
            *mediaRegistry_, *windowManager_);

        if (!localServer_->start()) {
            logger_->error("core", "Failed to start local HTTP server");
            return;
        }

        const int debugPort = resolveRemoteDebugPort();
        logger_->info(
            "core",
            std::string("TasselNCM v") + kVersion + " ready (ncm=" + ncmVersion_ +
                ", port=" + std::to_string(localServer_->port()) +
                (debugPort > 0 ? ", remoteDebugPort=" + std::to_string(debugPort) : "") + ")");
    } catch (const std::exception& ex) {
        if (logger_) {
            logger_->error("core", std::string("Initialization failed: ") + ex.what());
        }
        runtimeReady_.store(false);
    }
}

int App::resolveRemoteDebugPort() const {
    wchar_t buf[32]{};
    const DWORD len = GetEnvironmentVariableW(L"TASSEL_DEBUG_PORT", buf, 32);
    if (len > 0 && len < 32) {
        try {
            const int port = std::stoi(std::wstring(buf, len));
            if (port >= 1024 && port <= 65535) {
                return port;
            }
        } catch (...) {
        }
    }

    if (configStore_) {
        const auto cfg = configStore_->getModule("_tassel");
        const auto it = cfg.find("remoteDebugPort");
        if (it != cfg.end() && it->is_number_integer()) {
            const int port = it->get<int>();
            if (port >= 1024 && port <= 65535) {
                return port;
            }
        }
    }
    return 0;
}

void App::onResourceObserved(const std::string& url) {
    probeTracker_.recordResource(url);
}

void App::onMainFrameLoadStart(_cef_browser_t*, _cef_frame_t* frame, const std::string& url) {
    if (!localServer_ || localServer_->port() <= 0) {
        return;
    }

    const auto classification = classifyFrontendUrl(url);
    if (classification.page != PageKind::Main && classification.page != PageKind::SubApp) {
        return;
    }

    probeTracker_.recordInjection(url, classification.page);
    if (logger_) {
        logger_->info(
            "cef",
            std::string("Injecting runtime into page=") + std::string(toString(classification.page)) +
                " url=" + url);
    }

    const nlohmann::json bootstrap = {
        {"port", localServer_->port()},
        {"token", localServer_->token()},
        {"version", kVersion},
        {"page", std::string(toString(classification.page))},
        {"ncmVersion", ncmVersion_}
    };

    std::string payload = "window.__TASSEL_BOOTSTRAP__ = " + bootstrap.dump() + ";\n";
    payload.append(generated::runtimeBundleJs());
    cef::executeJavaScript(frame, payload, "tassel://runtime/bundle.js");
}

} // namespace tassel
