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

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tassel-ncm-progress-test-"));
const outNcmFile = path.join(tmpDir, "ncm.mjs");
await esbuild.build({
  entryPoints: [path.join(runtimeRoot, "src", "ncm", "index.ts")],
  outfile: outNcmFile,
  bundle: true,
  format: "esm",
  target: ["node20"],
});

const { createNcmApi } = await import(`file://${outNcmFile.replace(/\\/g, "/")}`);

function createMockLegacyHackerChannel() {
  const slots = {
    nej: {},
    "pc-new": {},
    websdk: {},
  };
  const stubs = {};

  const registerCall = function (eventName, fn) {
    const source = fn._from || "nej";
    slots[source][eventName] = fn;
    if (!stubs[eventName]) {
      stubs[eventName] = (...args) => {
        slots.nej[eventName]?.(...args);
        slots["pc-new"][eventName]?.(...args);
        slots.websdk[eventName]?.(...args);
      };
    }
  };
  registerCall.__HACKED__ = true;

  return {
    slots,
    channel: { registerCall },
    emit(eventName, ...args) {
      stubs[eventName]?.(...args);
    },
  };
}

function createMockStore() {
  return {
    getState: () => ({ playing: { playingState: 2 } }),
    dispatch: (a) => a,
    subscribe: () => () => {},
  };
}

test("registers onPlayProgress into pc-new slot without colliding with websdk", () => {
  const mock = createMockLegacyHackerChannel();
  const prevWindow = globalThis.window;
  globalThis.window = { channel: mock.channel };

  try {
    const websdkEvents = [];
    const ncmProgress = function (...args) {
      websdkEvents.push(args);
    };
    Object.defineProperty(ncmProgress, "_from", { get: () => "websdk" });
    mock.channel.registerCall("audioplayer.onPlayProgress", ncmProgress);

    const ncm = createNcmApi(createMockStore);
    const seenA = [];
    const seenB = [];
    const disposeA = ncm.onPlayProgress((s) => seenA.push(s));
    const disposeB = ncm.onPlayProgress((s) => seenB.push(s));

    assert.equal(typeof mock.slots["pc-new"]["audioplayer.onPlayProgress"], "function");
    assert.equal(mock.slots.websdk["audioplayer.onPlayProgress"], ncmProgress);

    // Simulate NCM re-registering websdk slot later (must NOT overwrite pc-new).
    const websdkEvents2 = [];
    const ncmProgress2 = function (...args) {
      websdkEvents2.push(args);
    };
    Object.defineProperty(ncmProgress2, "_from", { get: () => "websdk" });
    mock.channel.registerCall("audioplayer.onPlayProgress", ncmProgress2);

    mock.emit("audioplayer.onPlayProgress", "play-1", 12.5, 0.4, false);
    mock.emit("audioplayer.onPlayProgress", "play-1", "15.25", 0.5, false);

    assert.deepEqual(seenA, [12.5, 15.25]);
    assert.deepEqual(seenB, [12.5, 15.25]);
    assert.equal(websdkEvents.length, 0);
    assert.equal(websdkEvents2.length, 2);

    // Dispose A; B continues receiving ticks.
    disposeA();
    mock.emit("audioplayer.onPlayProgress", "play-1", 18.0, 0.6, false);
    assert.deepEqual(seenA, [12.5, 15.25]);
    assert.deepEqual(seenB, [12.5, 15.25, 18.0]);

    // audioplayer.onSeek dispatches target seconds from args[3].
    mock.emit("audioplayer.onSeek", "play-1", 0, 0, 42.75);
    assert.deepEqual(seenB, [12.5, 15.25, 18.0, 42.75]);

    disposeB();
    mock.emit("audioplayer.onPlayProgress", "play-1", 20.0, 0.7, false);
    assert.deepEqual(seenB, [12.5, 15.25, 18.0, 42.75]);
  } finally {
    globalThis.window = prevWindow;
  }
});

test("waits until window.channel.registerCall.__HACKED__ is true before attaching", async () => {
  const mock = createMockLegacyHackerChannel();
  const prevWindow = globalThis.window;
  const unhackedRegister = () => {
    throw new Error("should not call unhacked registerCall directly");
  };
  globalThis.window = { channel: { registerCall: unhackedRegister } };

  try {
    const ncm = createNcmApi(createMockStore);
    const seen = [];
    const dispose = ncm.onPlayProgress((s) => seen.push(s));

    // Swap in hacked registerCall and wait one retry tick (200ms).
    globalThis.window.channel = mock.channel;
    await new Promise((resolve) => setTimeout(resolve, 350));

    assert.equal(typeof mock.slots["pc-new"]["audioplayer.onPlayProgress"], "function");
    mock.emit("audioplayer.onPlayProgress", "play-2", 7.5, 0.2, false);
    assert.deepEqual(seen, [7.5]);

    dispose();
  } finally {
    globalThis.window = prevWindow;
  }
});
