export interface DynamicLyricWord {
  time: number;
  duration: number;
  word: string;
}

export interface LyricLine {
  time: number;
  duration: number;
  original: string;
  translated?: string;
  romaji?: string;
  words?: DynamicLyricWord[];
}

export interface LyricProgressResult {
  index: number;
  current: LyricLine | null;
  next: LyricLine | null;
  basicProgress: number;
}

const lyricFetchCache = new Map<string, LyricLine[]>();

export async function fetchLyricsById(trackId: string): Promise<LyricLine[]> {
  const id = String(trackId ?? "").trim();
  if (!id || !/^\d+$/.test(id)) {
    return [];
  }
  const cached = lyricFetchCache.get(id);
  if (cached) {
    return cached;
  }

  try {
    const url = `https://music.163.com/api/song/lyric/v1?id=${encodeURIComponent(id)}&cp=false&lv=1&tv=1&rv=1&yv=1&ytv=1&yrv=1`;
    const res = await fetch(url);
    if (!res.ok) {
      return [];
    }
    const data = (await res.json()) as {
      lrc?: { lyric?: string };
      tlyric?: { lyric?: string };
      romalrc?: { lyric?: string };
      yrc?: { lyric?: string };
      ytlrc?: { lyric?: string };
      yromalrc?: { lyric?: string };
    };
    const merged = mergeLyrics({
      yrc: data.yrc?.lyric,
      lrc: data.lrc?.lyric,
      tlyric: data.ytlrc?.lyric || data.tlyric?.lyric,
      romalrc: data.yromalrc?.lyric || data.romalrc?.lyric,
    });
    if (merged.length > 0) {
      lyricFetchCache.set(id, merged);
    }
    return merged;
  } catch {
    return [];
  }
}

interface RawTimedLine {
  time: number;
  text: string;
}

const LRC_TIME_RE = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
const YRC_LINE_RE = /^\[(\d+),(\d+)\](.*)$/;
const YRC_WORD_RE = /^\((\d+),(\d+),(\d+)\)([^(]*)/;

export function parseLrc(lrcText: string): RawTimedLine[] {
  if (!lrcText || typeof lrcText !== "string") {
    return [];
  }
  const results: RawTimedLine[] = [];
  for (const rawLine of lrcText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const times: number[] = [];
    LRC_TIME_RE.lastIndex = 0;
    let lastEnd = 0;
    let match: RegExpExecArray | null;
    while ((match = LRC_TIME_RE.exec(line)) !== null) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fracRaw = match[3] ?? "0";
      const ms =
        fracRaw.length === 1
          ? Number(fracRaw) * 100
          : fracRaw.length === 2
            ? Number(fracRaw) * 10
            : Number(fracRaw.slice(0, 3));
      times.push(minutes * 60000 + seconds * 1000 + ms);
      lastEnd = match.index + match[0].length;
    }

    if (times.length === 0) continue;
    const text = line.slice(lastEnd).trim();
    if (!text) continue;
    for (const time of times) {
      results.push({ time, text });
    }
  }
  results.sort((a, b) => a.time - b.time);
  return results;
}

export function parseYrc(yrcText: string): LyricLine[] {
  if (!yrcText || typeof yrcText !== "string") {
    return [];
  }
  const lines: LyricLine[] = [];
  for (const rawLine of yrcText.split(/\r?\n/)) {
    const line = rawLine.trim();
    const lineMatch = line.match(YRC_LINE_RE);
    if (!lineMatch) continue;

    const lineTime = Number(lineMatch[1]);
    const lineDuration = Number(lineMatch[2]);
    let rest = lineMatch[3] ?? "";
    const words: DynamicLyricWord[] = [];
    let fullText = "";

    while (rest.length > 0) {
      const wordMatch = rest.match(YRC_WORD_RE);
      if (!wordMatch) break;
      const wordTime = Number(wordMatch[1]);
      const wordDuration = Number(wordMatch[2]);
      const wordText = wordMatch[4] ?? "";
      fullText += wordText;

      const trimmed = wordText.trim();
      if (trimmed.length > 0) {
        const parts = trimmed.split(/\s+/).filter(Boolean);
        if (parts.length <= 1) {
          words.push({
            time: wordTime,
            duration: wordDuration,
            word: wordText,
          });
        } else {
          const perWord = wordDuration / parts.length;
          const hasLeadingSpace = /^\s/.test(wordText);
          const hasTrailingSpace = /\s$/.test(wordText);
          parts.forEach((part, idx) => {
            const prefix = idx === 0 && hasLeadingSpace ? " " : "";
            const suffix =
              idx < parts.length - 1 || hasTrailingSpace ? " " : "";
            words.push({
              time: wordTime + idx * perWord,
              duration: perWord,
              word: `${prefix}${part}${suffix}`,
            });
          });
        }
      }
      rest = rest.slice(wordMatch[0].length);
    }

    const original = fullText.trim();
    if (!original) continue;
    lines.push({
      time: lineTime,
      duration: lineDuration,
      original,
      words: words.length > 0 ? words : undefined,
    });
  }
  lines.sort((a, b) => a.time - b.time);
  return lines;
}

function attachNearestTrack(
  baseLines: LyricLine[],
  extras: RawTimedLine[],
  assign: (line: LyricLine, text: string) => void,
  toleranceMs = 150,
): void {
  if (extras.length === 0) return;
  for (const extra of extras) {
    let best: LyricLine | null = null;
    let bestDiff = toleranceMs + 1;
    for (const line of baseLines) {
      const diff = Math.abs(line.time - extra.time);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = line;
      }
    }
    if (best) {
      assign(best, extra.text);
    }
  }
}

function fillMissingDurations(lines: LyricLine[]): LyricLine[] {
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].duration || lines[i].duration <= 0) {
      const next = lines[i + 1];
      lines[i].duration = next ? Math.max(0, next.time - lines[i].time) : 0;
    }
  }
  return lines;
}

export function mergeLyrics(input: {
  lrc?: string;
  tlyric?: string;
  romalrc?: string;
  yrc?: string;
}): LyricLine[] {
  let base: LyricLine[] = [];
  if (input.yrc) {
    base = parseYrc(input.yrc);
  }
  if (base.length === 0 && input.lrc) {
    base = parseLrc(input.lrc).map((item) => ({
      time: item.time,
      duration: 0,
      original: item.text,
    }));
  }
  if (base.length === 0) {
    return [];
  }

  if (input.tlyric) {
    attachNearestTrack(base, parseLrc(input.tlyric), (line, text) => {
      line.translated = text;
    });
  }
  if (input.romalrc) {
    attachNearestTrack(base, parseLrc(input.romalrc), (line, text) => {
      line.romaji = text;
    });
  }

  return fillMissingDurations(base);
}

function normalizeReduxLineArray(raw: unknown): RawTimedLine[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const out: RawTimedLine[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const candidateTime = obj.time ?? obj.timestamp ?? obj.t;
    const rawTime =
      typeof candidateTime === "number"
        ? candidateTime
        : typeof candidateTime === "string" && candidateTime.trim() !== ""
          ? Number(candidateTime)
          : null;
    if (rawTime === null || !Number.isFinite(rawTime)) continue;

    const rawText =
      typeof obj.originalLyric === "string"
        ? obj.originalLyric
        : typeof obj.lyric === "string"
          ? obj.lyric
          : typeof obj.text === "string"
            ? obj.text
            : typeof obj.content === "string"
              ? obj.content
              : typeof obj.lrc === "string"
                ? obj.lrc
                : "";
    const text = rawText.trim();
    if (!text) continue;
    out.push({ time: rawTime, text });
  }

  // NCM 3.1.33 stores lyricLines[].time in seconds (even when values are exact integers).
  const maxTime = out.reduce((m, x) => Math.max(m, x.time), 0);
  if (maxTime > 0 && maxTime < 3600) {
    return out
      .map((x) => ({ time: Math.round(x.time * 1000), text: x.text }))
      .sort((a, b) => a.time - b.time);
  }
  return out.sort((a, b) => a.time - b.time);
}

export function extractLyricsFromReduxState(
  lyricSlice: Record<string, unknown> | null,
): LyricLine[] {
  if (!lyricSlice) {
    return [];
  }

  const yrcInfo =
    lyricSlice.yrcInfo && typeof lyricSlice.yrcInfo === "object"
      ? (lyricSlice.yrcInfo as Record<string, unknown>)
      : null;
  const rawYrc = typeof yrcInfo?.yrc === "string" ? yrcInfo.yrc : "";
  const rawYrcTrans =
    typeof yrcInfo?.yrcTrans === "string"
      ? yrcInfo.yrcTrans
      : typeof yrcInfo?.yrcTlyric === "string"
        ? yrcInfo.yrcTlyric
        : "";
  const rawYrcRoma =
    typeof yrcInfo?.yrcRoma === "string" ? yrcInfo.yrcRoma : "";

  const tLines = normalizeReduxLineArray(lyricSlice.tlyricLines);
  const rLines = normalizeReduxLineArray(lyricSlice.romaLyricLines);

  if (rawYrc.trim().length > 0) {
    const merged = mergeLyrics({
      yrc: rawYrc,
      tlyric: rawYrcTrans || undefined,
      romalrc: rawYrcRoma || undefined,
    });
    if (merged.length > 0) {
      if (!rawYrcTrans && tLines.length > 0) {
        attachNearestTrack(merged, tLines, (line, text) => {
          line.translated = text;
        });
      }
      if (!rawYrcRoma && rLines.length > 0) {
        attachNearestTrack(merged, rLines, (line, text) => {
          line.romaji = text;
        });
      }
      return fillMissingDurations(merged);
    }
  }

  const baseRaw = normalizeReduxLineArray(lyricSlice.lyricLines);
  if (baseRaw.length === 0) {
    return [];
  }
  const base: LyricLine[] = baseRaw.map((item) => ({
    time: item.time,
    duration: 0,
    original: item.text,
  }));
  attachNearestTrack(base, tLines, (line, text) => {
    line.translated = text;
  });
  attachNearestTrack(base, rLines, (line, text) => {
    line.romaji = text;
  });
  return fillMissingDurations(base);
}

export function evaluateLyricProgress(
  lines: LyricLine[],
  currentTimeMs: number,
): LyricProgressResult {
  if (lines.length === 0) {
    return { index: -1, current: null, next: null, basicProgress: -1 };
  }

  let nextIdx = lines.findIndex((line) => line.time > currentTimeMs);
  if (nextIdx === -1) {
    nextIdx = lines.length;
  }
  const currentIdx = nextIdx - 1;
  const current = currentIdx >= 0 ? lines[currentIdx] : null;
  const next = nextIdx < lines.length ? lines[nextIdx] : null;

  if (!current) {
    return { index: -1, current: null, next, basicProgress: 0 };
  }

  let progress = 1;
  if (current.words && current.words.length > 0) {
    let passedLen = 0;
    let partialLen = 0;
    let totalLen = 0;
    for (const w of current.words) {
      const len = w.word.length;
      totalLen += len;
      const wEnd = w.time + w.duration;
      if (currentTimeMs >= wEnd) {
        passedLen += len;
      } else if (currentTimeMs >= w.time && w.duration > 0) {
        partialLen += Math.max(0, Math.min(1, (currentTimeMs - w.time) / w.duration)) * len;
      }
    }
    progress = totalLen > 0 ? Math.max(0, Math.min(1, (passedLen + partialLen) / totalLen)) : 0;
  } else if (current.duration > 0) {
    progress = Math.max(
      0,
      Math.min(1, (currentTimeMs - current.time) / current.duration),
    );
  } else {
    progress = currentTimeMs >= current.time ? 1 : 0;
  }

  return {
    index: currentIdx,
    current,
    next,
    basicProgress: progress,
  };
}
