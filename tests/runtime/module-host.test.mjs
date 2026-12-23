import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const runtimeRoot = path.resolve(__dirname, "..", "..", "runtime");
const require = createRequire(import.meta.url);
const esbuild = require(path.join(runtimeRoot, "node_modules", "esbuild"));

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tassel-host-test-"));
const outHostFile = path.join(tmpDir, "module-host.mjs");
const outNcmFile = path.join(tmpDir, "ncm.mjs");
await esbuild.build({
  entryPoints: [path.join(runtimeRoot, "src", "module-host.ts")],
  outfile: outHostFile,
  bundle: true,
  format: "esm",
  target: ["node20"],
});
await esbuild.build({
  entryPoints: [path.join(runtimeRoot, "src", "ncm", "index.ts")],
  outfile: outNcmFile,
  bundle: true,
  format: "esm",
  target: ["node20"],
});

const { ModuleHost } = await import(`file://${outHostFile.replace(/\\/g, "/")}`);
const { createNcmApi } = await import(`file://${outNcmFile.replace(/\\/g, "/")}`);

function createMockBridge(initialConfig = {}) {
  const configs = structuredClone(initialConfig);
  const logs = [];
  return {
    configs,
    logs,
    async getConfig() {
      return structuredClone(configs);
    },
    async putModuleConfig(id, cfg) {
      configs[id] = structuredClone(cfg);
    },
    async listExternalModules() {
      return [];
    },
    async sendLog(level, tag, message) {
      logs.push({ level, tag, message });
    },
  };
}

function createMockNcm() {
  return {
    isReady: () => false,
    waitForReady: async () => false,
    getState: () => null,
    getPlayingSong: () => null,
    getPlayingState: () => null,
    getPlayingStateCode: () => null,
    getPlayingList: () => null,
    getLyricState: () => null,
    getResourceName: () => null,
    getResourceArtists: () => null,
    getHostPlaylists: () => ({ created: [], collected: [] }),
    navigate: () => false,
    dispatch: () => undefined,
    requestLyricsRefresh: () => {},
    onPlayProgress: () => () => {},
    subscribe: () => () => {},
    inspectStore: () => ({
      available: false,
      methodNames: [],
      topKeys: [],
      playingKeys: [],
      lyricKeys: [],
    }),
  };
}

test("filters modules by target page", async () => {
  const host = new ModuleHost({
    page: "subapp",
    bridge: createMockBridge(),
    ncm: createMockNcm(),
  });
  host.register({
    id: "main-only",
    name: "Main Only",
    description: "",
    pages: ["main"],
    defaultConfig: {},
    activate() {},
  });
  host.register({
    id: "sub-ok",
    name: "Sub Ok",
    description: "",
    pages: ["subapp"],
    defaultConfig: {},
    activate() {},
  });
  await host.activateAll();
  const s = host.summary();
  assert.deepEqual(s.active, ["sub-ok"]);
  assert.equal(s.errors.length, 0);
});

test("isolates activation errors without blocking siblings", async () => {
  const bridge = createMockBridge();
  let disposedOnFailure = false;
  const styleAdapter = {
    inject() {
      return () => {
        disposedOnFailure = true;
      };
    },
  };
  const isolatedHost = new ModuleHost({
    page: "main",
    bridge,
    ncm: createMockNcm(),
    styleAdapter,
  });
  isolatedHost.register({
    id: "broken",
    name: "Broken",
    description: "",
    pages: ["main"],
    defaultConfig: {},
    activate(ctx) {
      ctx.style.inject("body {}");
      throw new Error("boom");
    },
  });
  isolatedHost.register({
    id: "healthy",
    name: "Healthy",
    description: "",
    pages: ["main"],
    defaultConfig: {},
    activate() {},
  });

  await isolatedHost.activateAll();
  const s = isolatedHost.summary();
  assert.equal(disposedOnFailure, true);
  assert.deepEqual(s.active, ["healthy"]);
  assert.equal(s.errors.length, 1);
  assert.equal(s.errors[0].id, "broken");
  assert.match(s.errors[0].message, /boom/);
});

test("disposes injected styles and observers on deactivate", async () => {
  let styleRemoved = 0;
  let observerDisconnected = 0;
  const host = new ModuleHost({
    page: "main",
    bridge: createMockBridge(),
    ncm: createMockNcm(),
    styleAdapter: {
      inject: () => () => {
        styleRemoved += 1;
      },
    },
    observerAdapter: {
      observe: () => () => {
        observerDisconnected += 1;
      },
      waitFor: async () => null,
    },
  });
  host.register({
    id: "cleanup",
    name: "Cleanup",
    description: "",
    pages: ["main"],
    defaultConfig: {},
    activate(ctx) {
      ctx.style.inject(".a{}");
      ctx.dom.observe({}, {}, () => {});
    },
  });
  await host.activateAll();
  await host.deactivateAll();
  assert.equal(styleRemoved, 1);
  assert.equal(observerDisconnected, 1);
  assert.deepEqual(host.summary().active, []);
});

test("propagates config updates to subscribers and persistence bridge", async () => {
  const bridge = createMockBridge({ demo: { enabled: true, opacity: 0.5 } });
  const seen = [];
  const host = new ModuleHost({
    page: "main",
    bridge,
    ncm: createMockNcm(),
  });
  host.register({
    id: "demo",
    name: "Demo",
    description: "",
    pages: ["main"],
    defaultConfig: { enabled: false, opacity: 1 },
    activate(ctx) {
      ctx.config.subscribe((next, prev) => {
        seen.push({ next, prev });
      });
    },
  });
  await host.activateAll();
  await host.setModuleConfig("demo", { opacity: 0.8 });

  assert.equal(bridge.configs.demo.opacity, 0.8);
  assert.equal(bridge.configs.demo.enabled, true);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].prev.opacity, 0.5);
  assert.equal(seen[0].next.opacity, 0.8);
});

test("ncm api wraps redux store selectors and subscriptions", () => {
  let state = {
    playing: { playingState: "Pause", resourceName: "Song A" },
    "async:lyric": { lyricLines: [] },
  };
  const listeners = new Set();
  const mockStore = {
    getState: () => state,
    dispatch: (action) => action,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
  const ncm = createNcmApi(() => mockStore);
  assert.equal(ncm.isReady(), true);
  assert.equal(ncm.getResourceName(), "Song A");
  assert.deepEqual(ncm.inspectStore().lyricKeys, ["lyricLines"]);

  const changes = [];
  const dispose = ncm.subscribe(
    (s) => s.playing.resourceName,
    (next, prev) => changes.push({ next, prev }),
  );
  // Same value should not fire
  for (const fn of listeners) fn();
  assert.equal(changes.length, 0);

  state = { ...state, playing: { playingState: "Playing", resourceName: "Song B" } };
  for (const fn of listeners) fn();
  assert.deepEqual(changes, [{ next: "Song B", prev: "Song A" }]);

  dispose();
  state = { ...state, playing: { playingState: "Playing", resourceName: "Song C" } };
  for (const fn of listeners) fn();
  assert.equal(changes.length, 1);
});

test("maps numeric playingState enum values from NCM 3.1.33", () => {
  let code = -1;
  const mockStore = {
    getState: () => ({ playing: { playingState: code } }),
    dispatch: (a) => a,
    subscribe: () => () => {},
  };
  const ncm = createNcmApi(() => mockStore);
  assert.equal(ncm.getPlayingState(), "End");
  assert.equal(ncm.getPlayingStateCode(), -1);
  code = 0;
  assert.equal(ncm.getPlayingState(), "Stop");
  code = 1;
  assert.equal(ncm.getPlayingState(), "Pause");
  code = 2;
  assert.equal(ncm.getPlayingState(), "Playing");
});

test("ncm api normalizes host playlists and navigates via router history", () => {
  const pushed = [];
  const mockStore = {
    getState: () => ({
      "async:hostResource": {
        createPlaylist: [
          { id: 101, name: "My Likes", coverImgUrl: "https://x/1.jpg", playCount: 42, trackCount: 10, specialType: 5 },
          { id: "", name: "Invalid" },
        ],
        favPlaylist: [
          { id: "202", name: "Fav List", picUrl: "https://x/2.jpg", playCount: 50000, trackCount: 30 },
        ],
      },
    }),
    dispatch: (a) => a,
    subscribe: () => () => {},
  };
  const mockHistory = {
    location: { pathname: "/" },
    push(p) {
      pushed.push(p);
    },
  };
  const ncm = createNcmApi(() => mockStore, () => mockHistory);
  const lists = ncm.getHostPlaylists();
  assert.equal(lists.created.length, 1);
  assert.equal(lists.created[0].id, "101");
  assert.equal(lists.created[0].specialType, 5);
  assert.equal(lists.collected.length, 1);
  assert.equal(lists.collected[0].coverImgUrl, "https://x/2.jpg");

  assert.equal(ncm.navigate("/userDetail/artist/999"), true);
  assert.equal(ncm.navigate(""), false);
  assert.deepEqual(pushed, ["/userDetail/artist/999"]);
});

test("respects enabled flag and toggles modules dynamically", async () => {
  let activeStyles = 0;
  const bridge = createMockBridge();
  const host = new ModuleHost({
    page: "main",
    bridge,
    ncm: createMockNcm(),
    styleAdapter: {
      inject: () => {
        activeStyles += 1;
        return () => {
          activeStyles -= 1;
        };
      },
    },
  });
  host.register({
    id: "opt-in",
    name: "Opt In",
    description: "",
    pages: ["main"],
    defaultConfig: { enabled: false },
    activate(ctx) {
      ctx.style.inject(".opt{}");
    },
  });
  await host.activateAll();
  assert.deepEqual(host.summary().active, []);
  assert.equal(activeStyles, 0);

  await host.setModuleEnabled("opt-in", true);
  assert.deepEqual(host.summary().active, ["opt-in"]);
  assert.equal(activeStyles, 1);
  assert.equal(bridge.configs["opt-in"].enabled, true);

  await host.setModuleEnabled("opt-in", false);
  assert.deepEqual(host.summary().active, []);
  assert.equal(activeStyles, 0);
  assert.equal(bridge.configs["opt-in"].enabled, false);
});
