#pragma once

#include <atomic>
#include <filesystem>
#include <memory>
#include <string>

#include "probe/FrontendClassifier.h"

struct _cef_browser_t;
struct _cef_frame_t;

namespace tassel {

class ConfigStore;
class RollingLogger;
class MediaRegistry;
class ModuleScanner;
class LocalServer;
class WindowManager;

class App {
public:
    static constexpr const char* kVersion = "0.1.0";

    static App& instance();

    void installEarlyHooks();
    void initializeRuntime();

private:
    App() = default;
    ~App();

    App(const App&) = delete;
    App& operator=(const App&) = delete;

    void onMainFrameLoadStart(_cef_browser_t* browser, _cef_frame_t* frame, const std::string& url);
    void onResourceObserved(const std::string& url);
    int resolveRemoteDebugPort() const;
    static std::string queryHostVersion();

    std::atomic<bool> hooksInstalled_{false};
    std::atomic<bool> runtimeReady_{false};

    std::filesystem::path dataDir_;
    std::string ncmVersion_;
    ProbeTracker probeTracker_;

    std::unique_ptr<RollingLogger> logger_;
    std::unique_ptr<ConfigStore> configStore_;
    std::unique_ptr<MediaRegistry> mediaRegistry_;
    std::unique_ptr<ModuleScanner> moduleScanner_;
    std::unique_ptr<WindowManager> windowManager_;
    std::unique_ptr<LocalServer> localServer_;
};

} // namespace tassel
