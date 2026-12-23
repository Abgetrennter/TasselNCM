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

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tassel-lyrics-test-"));
const outFile = path.join(tmpDir, "lyrics.mjs");
await esbuild.build({
  entryPoints: [path.join(runtimeRoot, "src", "ncm", "lyrics.ts")],
  outfile: outFile,
  bundle: true,
  format: "esm",
  target: ["node20"],
});

const {
  parseLrc,
  parseYrc,
  mergeLyrics,
  extractLyricsFromReduxState,
  evaluateLyricProgress,
} = await import(`file://${outFile.replace(/\\/g, "/")}`);

test("parseLrc parses single and multi-timestamp lines sorted by time", () => {
  const lines = parseLrc(`
    [00:12.50]Chorus line
    [00:05.100]Intro line
    [00:20.00][01:00.25]Repeated
    [00:30.00]
  `);
  assert.equal(lines.length, 4);
  assert.deepEqual(lines[0], { time: 5100, text: "Intro line" });
  assert.deepEqual(lines[1], { time: 12500, text: "Chorus line" });
  assert.deepEqual(lines[2], { time: 20000, text: "Repeated" });
  assert.deepEqual(lines[3], { time: 60250, text: "Repeated" });
});

test("parseYrc parses CJK and English multi-word timings", () => {
  const yrc = [
    "[1000,2000](1000,500,0)你(1500,500,0)好(2000,1000,0)世界",
    "[4000,2000](4000,1000,0)Hello (5000,1000,0)my world",
  ].join("\n");
  const lines = parseYrc(yrc);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].original, "你好世界");
  assert.equal(lines[0].words.length, 3);
  assert.equal(lines[1].original, "Hello my world");
  assert.equal(lines[1].words.length, 3);
  assert.equal(lines[1].words[1].word, "my ");
  assert.equal(lines[1].words[2].word, "world");
});

test("mergeLyrics aligns translation and romaji within tolerance", () => {
  const merged = mergeLyrics({
    yrc: "[1000,2000](1000,1000,0)雨(2000,1000,0)音",
    tlyric: "[00:01.05]雨声",
    romalrc: "[00:00.98]Amaoto",
  });
  assert.equal(merged.length, 1);
  assert.equal(merged[0].translated, "雨声");
  assert.equal(merged[0].romaji, "Amaoto");
});

test("extractLyricsFromReduxState supports raw yrcInfo and lyricLines arrays", () => {
  const fromYrc = extractLyricsFromReduxState({
    yrcInfo: {
      yrc: "[1000,1000](1000,500,0)测(1500,500,0)试",
    },
    tlyricLines: [{ time: 1.0, lyric: "Test" }],
  });
  assert.equal(fromYrc.length, 1);
  assert.equal(fromYrc[0].original, "测试");

  const fromArray = extractLyricsFromReduxState({
    lyricLines: [
      { time: 1.2, originalLyric: "First" },
      { time: 4.2, originalLyric: "Second" },
    ],
    tlyricLines: [{ time: 1.2, originalLyric: "第一句" }],
  });
  assert.equal(fromArray.length, 2);
  assert.equal(fromArray[0].time, 1200);
  assert.equal(fromArray[0].duration, 3000);
  assert.equal(fromArray[0].translated, "第一句");

  const fromIntSeconds = extractLyricsFromReduxState({
    lyricLines: [
      { time: 10, lyric: "整数秒歌词" },
      { time: 20, lyric: "下一句" },
    ],
  });
  assert.equal(fromIntSeconds.length, 2);
  assert.equal(fromIntSeconds[0].time, 10000);
  assert.equal(fromIntSeconds[0].duration, 10000);
  assert.equal(fromIntSeconds[1].time, 20000);
});

test("evaluateLyricProgress handles before-start, word-level YRC, and line fallback", () => {
  const yrcLines = parseYrc("[1000,2000](1000,1000,0)AB(2000,1000,0)CD");
  const before = evaluateLyricProgress(yrcLines, 500);
  assert.equal(before.index, -1);
  assert.equal(before.next?.original, "ABCD");

  const mid = evaluateLyricProgress(yrcLines, 2000);
  assert.equal(mid.index, 0);
  assert.ok(Math.abs(mid.basicProgress - 0.5) < 0.01);

  const lrcLines = mergeLyrics({ lrc: "[00:01.00]Line1\n[00:05.00]Line2" });
  const lrcMid = evaluateLyricProgress(lrcLines, 3000);
  assert.equal(lrcMid.index, 0);
  assert.ok(Math.abs(lrcMid.basicProgress - 0.5) < 0.01);

  const after = evaluateLyricProgress(lrcLines, 9000);
  assert.equal(after.index, 1);
  assert.equal(after.basicProgress, 1);
});
