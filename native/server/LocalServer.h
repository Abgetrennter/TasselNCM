#pragma once

#include <atomic>
#include <filesystem>
#include <memory>
#include <string>
#include <thread>

namespace httplib {
class Server;
}

namespace tassel {

class ConfigStore;
class RollingLogger;
class ProbeTracker;
class ModuleScanner;
class MediaRegistry;
class WindowManager;

struct ServerMeta {
    std::string version;
    std::string ncmVersion;
    std::filesystem::path dataDir;
};

class LocalServer {
public:
    LocalServer(
        ServerMeta meta,
        ConfigStore& configStore,
        RollingLogger& logger,
        ProbeTracker& probeTracker,
        ModuleScanner& moduleScanner,
        MediaRegistry& mediaRegistry,
        WindowManager& windowManager);
    ~LocalServer();

    LocalServer(const LocalServer&) = delete;
    LocalServer& operator=(const LocalServer&) = delete;

    bool start();
    void stop();

    int port() const noexcept { return port_.load(); }
    const std::string& token() const noexcept { return token_; }

private:
    static std::string generateToken();
    static const char* guessMimeType(const std::filesystem::path& filePath);
    void registerRoutes();

    ServerMeta meta_;
    ConfigStore& configStore_;
    RollingLogger& logger_;
    ProbeTracker& probeTracker_;
    ModuleScanner& moduleScanner_;
    MediaRegistry& mediaRegistry_;
    WindowManager& windowManager_;

    std::string token_;
    std::atomic<int> port_{0};
    std::unique_ptr<httplib::Server> server_;
    std::thread thread_;
};

} // namespace tassel
