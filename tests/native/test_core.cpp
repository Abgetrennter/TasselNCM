#include <httplib.h>

#include "core/ConfigStore.h"
#include "core/DataDir.h"
#include "core/RollingLogger.h"
#include "core/Utf8.h"
#include "probe/FrontendClassifier.h"
#include "server/LocalServer.h"
#include "server/MediaRegistry.h"
#include "server/ModuleScanner.h"
#include "win32/WindowManager.h"

#include <chrono>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

namespace fs = std::filesystem;

namespace {

void expect(bool cond, const std::string& message) {
    if (!cond) {
        throw std::runtime_error("ASSERT FAILED: " + message);
    }
}

class TempDir {
public:
    TempDir() {
        const auto stamp = std::chrono::steady_clock::now().time_since_epoch().count();
        path_ = fs::temp_directory_path() / (L"tassel_ncm_test_" + std::to_wstring(stamp));
        fs::create_directories(path_);
    }

    ~TempDir() {
        std::error_code ec;
        fs::remove_all(path_, ec);
    }

    const fs::path& path() const noexcept { return path_; }

private:
    fs::path path_;
};

void writeText(const fs::path& file, const std::string& content) {
    fs::create_directories(file.parent_path());
    std::ofstream out(file, std::ios::binary | std::ios::trunc);
    out << content;
}

void testFrontendClassifier() {
    auto c1 = tassel::classifyFrontendUrl("orpheus://orpheus/pub/app.html?foo=1");
    expect(c1.page == tassel::PageKind::Main, "app.html page should be Main");
    expect(c1.resource == tassel::ResourceKind::AppHtml, "app.html resource should be AppHtml");

    auto c2 = tassel::classifyFrontendUrl("orpheus://orpheus/pub/subapp.html");
    expect(c2.page == tassel::PageKind::SubApp, "subapp.html page should be SubApp");

    auto c3 = tassel::classifyFrontendUrl("orpheus://orpheus/pub/index.html");
    expect(c3.page == tassel::PageKind::NextVip, "index.html page should be NextVip");

    auto c4 = tassel::classifyFrontendUrl("orpheus://orpheus/pub/hybrid/app.chunk.549fd88.js");
    expect(c4.resource == tassel::ResourceKind::HybridAppChunk, "chunk should be HybridAppChunk");

    tassel::ProbeTracker tracker;
    tracker.recordResource("orpheus://orpheus/pub/hybrid/app.chunk.abc.js");
    tracker.recordInjection("orpheus://orpheus/pub/app.html", tassel::PageKind::Main);
    const auto j = tracker.toJson();
    expect(j["observedCount"].get<int>() == 1, "observedCount == 1");
    expect(j["injectionCount"].get<int>() == 1, "injectionCount == 1");
    expect(j["lastInjectionPage"].get<std::string>() == "main", "lastInjectionPage == main");
    expect(!j["hybridAppChunkUrl"].get<std::string>().empty(), "hybridAppChunkUrl captured");
}

void testDataDirValidation() {
    expect(tassel::isBareDriveRoot(L"C:\\"), "C:\\ is bare drive root");
    expect(!tassel::isBareDriveRoot(L"C:\\Users\\Test\\TasselNCM"), "nested dir is not bare root");
    expect(!tassel::ensureDataDirLayout(L"C:\\"), "ensureDataDirLayout rejects bare root");
}

void testConfigStoreRoundTrip() {
    TempDir tmp;
    const auto cfgPath = tmp.path() / L"config.json";
    tassel::ConfigStore store(cfgPath);
    expect(store.load(), "initial load succeeds");
    expect(store.setModule("tiny-ncm", {{"enabled", true}, {"font", "HarmonyOS Sans"}}),
           "setModule writes atomically");

    tassel::ConfigStore reloaded(cfgPath);
    expect(reloaded.load(), "reload succeeds");
    const auto mod = reloaded.getModule("tiny-ncm");
    expect(mod["enabled"].get<bool>() == true, "enabled preserved");
    expect(mod["font"].get<std::string>() == "HarmonyOS Sans", "font preserved");
}

void testRollingLoggerRotation() {
    TempDir tmp;
    const auto logPath = tmp.path() / L"tassel.log";
    tassel::RollingLogger logger(logPath, 120);
    for (int i = 0; i < 6; ++i) {
        logger.info("test", std::string(40, 'a' + static_cast<char>(i)));
    }
    expect(fs::exists(logPath), "active log exists");
    expect(fs::exists(tmp.path() / L"tassel.log.1"), "rotated backup log exists");
}

void testMediaRegistry() {
    TempDir tmp;
    const auto img = tmp.path() / L"bg.png";
    writeText(img, "fake-png");

    tassel::MediaRegistry registry;
    const auto id = registry.registerFile(img);
    expect(id.has_value() && id->size() == 32, "media id generated");
    expect(registry.resolve(*id).has_value(), "media resolves");
    expect(!registry.registerFile(tmp.path() / L"missing.png").has_value(),
           "missing file rejected");
}

void testModuleScannerAndTraversalGuard() {
    TempDir tmp;
    const auto modDir = tmp.path() / L"modules" / L"demo-ui";
    writeText(modDir / L"manifest.json", R"({
        "id": "demo-ui",
        "name": "Demo UI",
        "version": "1.0.0",
        "entry": "index.js",
        "pages": ["main"]
    })");
    writeText(modDir / L"index.js", "console.log('demo');");
    writeText(tmp.path() / L"secret.txt", "do-not-leak");

    tassel::ModuleScanner scanner(tmp.path() / L"modules");
    scanner.scan();
    const auto mods = scanner.list();
    expect(mods.size() == 1 && mods[0].id == "demo-ui", "demo-ui discovered");

    expect(scanner.resolveModuleFile("demo-ui", "index.js").has_value(), "entry resolves");
    expect(!scanner.resolveModuleFile("demo-ui", "../../secret.txt").has_value(),
           "path traversal blocked");
    expect(!scanner.resolveModuleFile("demo-ui", "/etc/passwd").has_value(),
           "absolute path blocked");
}

void testLocalServerAuthAndRoutes() {
    TempDir tmp;
    tassel::ensureDataDirLayout(tmp.path());

    const auto modDir = tmp.path() / L"modules" / L"sample";
    writeText(modDir / L"manifest.json", R"({
        "id": "sample",
        "name": "Sample",
        "version": "0.1.0",
        "entry": "main.js"
    })");
    writeText(modDir / L"main.js", "export const ok = true;");
    writeText(tmp.path() / L"outside.txt", "secret");

    tassel::RollingLogger logger(tmp.path() / L"tassel.log");
    tassel::ConfigStore store(tmp.path() / L"config.json");
    store.load();
    tassel::ProbeTracker probe;
    tassel::ModuleScanner scanner(tmp.path() / L"modules");
    scanner.scan();
    tassel::MediaRegistry mediaRegistry;
    tassel::WindowManager windowManager;

    tassel::LocalServer server(
        {"0.1.0", "3.1.33.0", tmp.path()},
        store, logger, probe, scanner, mediaRegistry, windowManager);
    expect(server.start(), "LocalServer starts");
    expect(server.port() > 0, "LocalServer binds valid port");

    httplib::Client client("127.0.0.1", server.port());
    client.set_connection_timeout(3);
    client.set_read_timeout(3);

    // Unauthorized without token
    auto unauth = client.Get("/api/meta");
    expect(unauth && unauth->status == 401, "missing token returns 401");

    httplib::Headers authHeaders{{"X-Tassel-Token", server.token()}};

    auto meta = client.Get("/api/meta", authHeaders);
    expect(meta && meta->status == 200, "GET /api/meta returns 200");
    auto metaJson = nlohmann::json::parse(meta->body);
    expect(metaJson["version"].get<std::string>() == "0.1.0", "meta version matches");

    auto putRes = client.Put("/api/config/test-mod", authHeaders,
                             R"({"enabled":true,"scale":2})", "application/json");
    expect(putRes && putRes->status == 200, "PUT /api/config/test-mod returns 200");

    auto getCfg = client.Get("/api/config", authHeaders);
    expect(getCfg && getCfg->status == 200, "GET /api/config returns 200");
    auto cfgJson = nlohmann::json::parse(getCfg->body);
    expect(cfgJson["test-mod"]["scale"].get<int>() == 2, "config round-trip succeeded");

    auto modFile = client.Get("/api/modules/sample/main.js", authHeaders);
    expect(modFile && modFile->status == 200 &&
           modFile->body.find("ok = true") != std::string::npos,
           "GET /api/modules/sample/main.js serves file");

    auto traversal = client.Get("/api/modules/sample/../../outside.txt", authHeaders);
    expect(traversal && (traversal->status == 404 || traversal->status == 400),
           "module traversal blocked over HTTP");

    // Window corner validation
    auto badCorner = client.Post("/api/window/corner", authHeaders,
                                 R"({"mode":"bogus"})", "application/json");
    expect(badCorner && badCorner->status == 400, "invalid corner mode returns 400");

    auto goodCorner = client.Post("/api/window/corner", authHeaders,
                                  R"({"mode":"round"})", "application/json");
    expect(goodCorner && goodCorner->status == 200, "valid corner mode returns 200");

    // Media registration + full & Range streaming
    const auto mediaPath = tmp.path() / L"sample.bin";
    writeText(mediaPath, "0123456789abcdef");

    const nlohmann::json missingBody = {{"path", tassel::utf8::fromWide((tmp.path() / L"none.bin").wstring())}};
    auto missingMedia = client.Post("/api/media/register", authHeaders,
                                    missingBody.dump(), "application/json");
    expect(missingMedia && missingMedia->status == 404, "missing media returns 404");

    const nlohmann::json regBody = {{"path", tassel::utf8::fromWide(mediaPath.wstring())}};
    auto regRes = client.Post("/api/media/register", authHeaders,
                              regBody.dump(), "application/json");
    expect(regRes && regRes->status == 200, "register media returns 200");
    const auto regJson = nlohmann::json::parse(regRes->body);
    const std::string mediaId = regJson["id"].get<std::string>();

    auto fullMedia = client.Get(("/media/" + mediaId).c_str());
    expect(fullMedia && fullMedia->status == 200 && fullMedia->body == "0123456789abcdef",
           "GET /media/:id returns full payload");
    expect(fullMedia->get_header_value("Accept-Ranges") == "bytes",
           "Accept-Ranges header present");

    httplib::Headers rangeHeaders{{"Range", "bytes=2-5"}};
    auto partMedia = client.Get(("/media/" + mediaId).c_str(), rangeHeaders);
    expect(partMedia && partMedia->status == 206 && partMedia->body == "2345",
           "Range GET returns 206 with exact slice");
    expect(partMedia->get_header_value("Content-Range") == "bytes 2-5/16",
           "Content-Range matches requested slice");

    auto unknownMedia = client.Get("/media/00000000000000000000000000000000");
    expect(unknownMedia && unknownMedia->status == 404, "unknown media id returns 404");

    server.stop();
}

} // namespace

int main() {
    try {
        testFrontendClassifier();
        testDataDirValidation();
        testConfigStoreRoundTrip();
        testRollingLoggerRotation();
        testMediaRegistry();
        testModuleScannerAndTraversalGuard();
        testLocalServerAuthAndRoutes();
        std::cout << "All native TasselNCM unit tests passed.\n";
        return 0;
    } catch (const std::exception& ex) {
        std::cerr << ex.what() << '\n';
        return 1;
    }
}
