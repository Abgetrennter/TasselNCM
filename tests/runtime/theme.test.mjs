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

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tassel-theme-test-"));
const outThemeFile = path.join(tmpDir, "theme.mjs");
const outHostFile = path.join(tmpDir, "module-host.mjs");
await esbuild.build({
  entryPoints: [path.join(runtimeRoot, "src", "theme", "index.ts")],
  outfile: outThemeFile,
  bundle: true,
  format: "esm",
  target: ["node20"],
});
await esbuild.build({
  entryPoints: [path.join(runtimeRoot, "src", "module-host.ts")],
  outfile: outHostFile,
  bundle: true,
  format: "esm",
  target: ["node20"],
});

const { computeMd3Palette } = await import(`file://${outThemeFile.replace(/\\/g, "/")}`);
const { ModuleHost } = await import(`file://${outHostFile.replace(/\\/g, "/")}`);

const HEX_RE = /^#[0-9a-f]{6}$/;
const RGB_RE = /^\d{1,3},\s*\d{1,3},\s*\d{1,3}$/;

test("computeMd3Palette outputs valid hex and rgb tuples across variants and modes", () => {
  const variants = ["tonalSpot", "vibrant", "expressive", "fidelity"];
  const seeds = [0xffec4141, 0xff2979ff, 0xff1db954, 0xff6750a4];

  for (const variant of variants) {
    for (const isDark of [true, false]) {
      const p = computeMd3Palette(seeds[0], isDark, variant, "https://example.com/a.jpg");
      assert.equal(p.isDark, isDark);
      assert.equal(p.variant, variant);
      assert.equal(p.sourceUrl, "https://example.com/a.jpg");
      assert.match(p.seedHex, HEX_RE);
      for (const key of [
        "primary",
        "onPrimary",
        "primaryContainer",
        "onPrimaryContainer",
        "secondary",
        "secondaryContainer",
        "tertiary",
        "surface",
        "surfaceContainerLowest",
        "surfaceContainerLow",
        "surfaceContainer",
        "surfaceContainerHigh",
        "surfaceContainerHighest",
        "onSurface",
        "onSurfaceVariant",
        "outline",
        "outlineVariant",
      ]) {
        assert.match(p[key], HEX_RE, `${variant}/${isDark} ${key}`);
        assert.match(p[`${key}Rgb`], RGB_RE, `${variant}/${isDark} ${key}Rgb`);
      }
    }
  }

  const darkSurfaceLum = computeMd3Palette(seeds[1], true, "tonalSpot").surfaceRgb
    .split(",")
    .map(Number)
    .reduce((a, b) => a + b, 0);
  const lightSurfaceLum = computeMd3Palette(seeds[1], false, "tonalSpot").surfaceRgb
    .split(",")
    .map(Number)
    .reduce((a, b) => a + b, 0);
  assert.ok(darkSurfaceLum < lightSurfaceLum, "dark surface should be darker than light surface");
});

test("ModuleHost loads external modules and hot-reloads updated code with style cleanup", async () => {
  let version = 1;
  const injectedStyles = [];
  const removedStyles = [];
  const configs = {};

  const bridge = {
    getConfig: async () => ({ ...configs }),
    putModuleConfig: async (id, cfg) => {
      configs[id] = { ...cfg };
    },
    listExternalModules: async () => [
      {
        id: "demo-ext",
        name: "Demo External",
        version: `0.${version}.0`,
        entry: "dist/index.js",
        style: "style.css",
        pages: ["main"],
        isDev: false,
      },
    ],
    fetchExternalModuleText: async (_id, relPath) => {
      if (relPath === "style.css") {
        return `.demo { opacity: ${version === 1 ? "0.5" : "0.9"}; }`;
      }
      return `return {
        id: "demo-ext",
        name: "Demo v${version}",
        description: "hot",
        pages: ["main"],
        defaultConfig: { enabled: true },
        activate(ctx) {
          ctx.style.inject(".inner-v${version}{}");
        }
      };`;
    },
    sendLog: async () => {},
  };

  const ncm = {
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

  const host = new ModuleHost({
    page: "main",
    bridge,
    ncm,
    styleAdapter: {
      inject(moduleId, css) {
        injectedStyles.push({ moduleId, css });
        return () => {
          removedStyles.push({ moduleId, css });
        };
      },
    },
  });

  await host.activateAll();
  assert.deepEqual(host.summary().active, ["demo-ext"]);
  assert.equal(host.listRegisteredModules()[0].isExternal, true);
  assert.equal(host.listRegisteredModules()[0].name, "Demo v1");
  assert.equal(injectedStyles.length, 2);

  version = 2;
  await host.reloadExternalModules();
  assert.equal(removedStyles.length, 2, "old external styles must be disposed before reload");
  assert.equal(host.listRegisteredModules()[0].name, "Demo v2");
  assert.equal(injectedStyles.length, 4);
  assert.match(injectedStyles[2].css, /0\.9/);
  assert.match(injectedStyles[3].css, /inner-v2/);
});
