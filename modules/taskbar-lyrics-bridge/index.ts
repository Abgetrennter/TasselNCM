import {
  evaluateLyricProgress,
  extractLyricsFromReduxState,
  fetchLyricsById,
  type LyricLine,
} from "../../runtime/src/ncm/lyrics";
import type { DisposeFn, TasselContext, TasselModule } from "../../runtime/src/types";

export interface TaskbarLyricsConfig extends Record<string, unknown> {
  enabled: boolean;
  port: number;
  karaoke: boolean;
  extraMode: "translation" | "romaji" | "nextLine" | "none";
  offsetMs: number;
}

interface LyricsPayload {
  basic: string;
  extra: string;
  basic_progress: number;
  extra_progress: number;
}

let healthTimer: ReturnType<typeof setInterval> | null = null;
let disposers: DisposeFn[] = [];
let backendOnline = false;
let currentLines: LyricLine[] = [];
let lastLineIndex = -2;
let lastPostTime = 0;
let lastProgressTickAt = 0;
let loggedProgressActive = false;
let currentTrackId = "";
let lastLoggedTrackKey = "";
let activeCfg: TaskbarLyricsConfig | null = null;
let activeCtx: TasselContext<TaskbarLyricsConfig> | null = null;

function formatArtists(artists: unknown[] | null): string {
  if (!Array.isArray(artists)) return "";
  return artists
    .map((a) =>
      a && typeof a === "object" && typeof (a as { name?: unknown }).name === "string"
        ? (a as { name: string }).name
        : "",
    )
    .filter(Boolean)
    .join(" / ");
}

async function postLyrics(port: number, payload: LyricsPayload): Promise<void> {
  if (!backendOnline) {
    return;
  }
  try {
    const res = await fetch(`http://127.0.0.1:${port}/taskbar/lyrics/lyrics`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      backendOnline = false;
    }
  } catch {
    backendOnline = false;
  }
}

function sendTrackHeader(ctx: TasselContext<TaskbarLyricsConfig>, cfg: TaskbarLyricsConfig): void {
  const title = ctx.ncm.getResourceName() ?? "";
  const artists = formatArtists(ctx.ncm.getResourceArtists());
  if (!title && !artists) return;
  void postLyrics(cfg.port, {
    basic: title,
    extra: artists,
    basic_progress: -1,
    extra_progress: -1,
  });
}

function formatExtra(
  cfg: TaskbarLyricsConfig,
  current: LyricLine,
  next: LyricLine | null,
  basicProgress: number,
): { extra: string; extraProgress: number } {
  switch (cfg.extraMode) {
    case "translation":
      if (current.translated) {
        return { extra: current.translated, extraProgress: cfg.karaoke ? basicProgress : -1 };
      }
      return { extra: next?.original ?? "", extraProgress: -1 };
    case "romaji":
      if (current.romaji) {
        return { extra: current.romaji, extraProgress: cfg.karaoke ? basicProgress : -1 };
      }
      if (current.translated) {
        return { extra: current.translated, extraProgress: cfg.karaoke ? basicProgress : -1 };
      }
      return { extra: next?.original ?? "", extraProgress: -1 };
    case "nextLine":
      return { extra: next?.original ?? "", extraProgress: -1 };
    case "none":
    default:
      return { extra: "", extraProgress: -1 };
  }
}

function sendLine(
  cfg: TaskbarLyricsConfig,
  current: LyricLine,
  next: LyricLine | null,
  basicProgress: number,
): void {
  const { extra, extraProgress } = formatExtra(cfg, current, next, basicProgress);
  void postLyrics(cfg.port, {
    basic: current.original,
    extra,
    basic_progress: cfg.karaoke ? basicProgress : -1,
    extra_progress: extraProgress,
  });
}

function refreshLyricsFromStore(ctx: TasselContext<TaskbarLyricsConfig>): void {
  const lyricSlice = ctx.ncm.getLyricState();
  currentLines = extractLyricsFromReduxState(lyricSlice);
  lastLineIndex = -2;

  if (currentLines.length > 0) {
    const hasYrc = currentLines.some((line) => Boolean(line.words && line.words.length > 0));
    const logKey = `${currentTrackId}:${currentLines.length}:${hasYrc ? 1 : 0}`;
    if (logKey !== lastLoggedTrackKey) {
      lastLoggedTrackKey = logKey;
      ctx.log.info(
        `Loaded ${currentLines.length} lines (hasYrc=${hasYrc}) for track=${currentTrackId || "unknown"}`,
      );
    }
  }
}

function pushCurrentFallbackLine(
  ctx: TasselContext<TaskbarLyricsConfig>,
  cfg: TaskbarLyricsConfig,
): void {
  if (!backendOnline || currentLines.length === 0) {
    return;
  }
  const playing = ctx.ncm.getPlayingSong();
  const idxRaw = playing?.playingLyricLineNumber;
  if (typeof idxRaw === "number" && idxRaw >= 0 && idxRaw < currentLines.length) {
    lastLineIndex = idxRaw;
    sendLine(cfg, currentLines[idxRaw], currentLines[idxRaw + 1] ?? null, -1);
  }
}

async function ensureLyricsLoaded(
  ctx: TasselContext<TaskbarLyricsConfig>,
  cfg: TaskbarLyricsConfig,
  trackId: string,
): Promise<void> {
  refreshLyricsFromStore(ctx);
  if (currentLines.length > 0) {
    return;
  }
  if (!trackId) {
    return;
  }
  ctx.ncm.requestLyricsRefresh();
  const fetched = await fetchLyricsById(trackId);
  if (trackId !== currentTrackId || fetched.length === 0) {
    return;
  }
  if (currentLines.length === 0) {
    currentLines = fetched;
    lastLineIndex = -2;
    const hasYrc = fetched.some((line) => Boolean(line.words && line.words.length > 0));
    ctx.log.info(`Fetched ${fetched.length} lines via API (hasYrc=${hasYrc}) for track=${trackId}`);
    if (Date.now() - lastProgressTickAt > 1500) {
      pushCurrentFallbackLine(ctx, cfg);
    }
  }
}

async function checkBackendHealth(
  ctx: TasselContext<TaskbarLyricsConfig>,
  cfg: TaskbarLyricsConfig,
): Promise<void> {
  try {
    const res = await fetch(`http://127.0.0.1:${cfg.port}/taskbar/lyrics/lyrics`, {
      method: "OPTIONS",
    });
    const wasOnline = backendOnline;
    backendOnline = res.ok;
    if (backendOnline && !wasOnline) {
      ctx.log.info(`Taskbar-Lyrics backend online on 127.0.0.1:${cfg.port}`);
      void ensureLyricsLoaded(ctx, cfg, currentTrackId).then(() => {
        if (currentLines.length > 0 && Date.now() - lastProgressTickAt > 1500) {
          pushCurrentFallbackLine(ctx, cfg);
        } else if (currentLines.length === 0) {
          sendTrackHeader(ctx, cfg);
        }
      });
    }
  } catch {
    backendOnline = false;
  }
}

function handleProgress(
  ctx: TasselContext<TaskbarLyricsConfig>,
  cfg: TaskbarLyricsConfig,
  seconds: number,
): void {
  lastProgressTickAt = Date.now();
  if (!loggedProgressActive) {
    loggedProgressActive = true;
    ctx.log.info(`PlayProgress active (t=${seconds.toFixed(2)}s, lines=${currentLines.length})`);
  }

  if (!backendOnline) {
    return;
  }
  if (currentLines.length === 0) {
    refreshLyricsFromStore(ctx);
    if (currentLines.length === 0) {
      return;
    }
  }

  const currentTimeMs = seconds * 1000 + (cfg.offsetMs ?? 0);
  const progress = evaluateLyricProgress(currentLines, currentTimeMs);
  const isLineChanged = progress.index !== lastLineIndex;

  const now = Date.now();
  if (!isLineChanged) {
    if (!cfg.karaoke) return;
    if (now - lastPostTime < 60) return;
  }

  lastLineIndex = progress.index;
  lastPostTime = now;

  if (!progress.current) {
    sendTrackHeader(ctx, cfg);
    return;
  }

  sendLine(cfg, progress.current, progress.next, progress.basicProgress);
}

function cleanup(): void {
  if (healthTimer) {
    clearInterval(healthTimer);
    healthTimer = null;
  }
  for (const d of disposers) {
    try {
      d();
    } catch {}
  }
  disposers = [];
  backendOnline = false;
  currentLines = [];
  lastLineIndex = -2;
  lastProgressTickAt = 0;
  loggedProgressActive = false;
  currentTrackId = "";
  lastLoggedTrackKey = "";
}

export const taskbarLyricsBridgeModule: TasselModule<TaskbarLyricsConfig> = {
  id: "taskbar-lyrics-bridge",
  name: "任务栏歌词桥接",
  description: "直接复用网易云 Redux 歌词与进度，向 TasselLyrics 后端 (127.0.0.1:27232) 推送逐字歌词。",
  pages: ["main"],
  defaultConfig: {
    enabled: true,
    port: 27232,
    karaoke: true,
    extraMode: "translation",
    offsetMs: 0,
  },
  configSchema: [
    { key: "port", label: "后端端口", type: "number", min: 1024, max: 65535, step: 1 },
    { key: "karaoke", label: "卡拉 OK 逐字高亮", type: "boolean" },
    {
      key: "extraMode",
      label: "副歌词模式",
      type: "select",
      options: [
        { label: "翻译（无则下一句）", value: "translation" },
        { label: "罗马音（无则翻译）", value: "romaji" },
        { label: "下一句", value: "nextLine" },
        { label: "不显示副歌词", value: "none" },
      ],
    },
    { key: "offsetMs", label: "时间偏移", type: "number", min: -2000, max: 2000, step: 50, unit: "ms" },
  ],
  activate(ctx) {
    activeCtx = ctx;
    activeCfg = ctx.config.get();
    cleanup();

    void checkBackendHealth(ctx, activeCfg);
    healthTimer = setInterval(() => {
      if (activeCtx && activeCfg) {
        void checkBackendHealth(activeCtx, activeCfg);
      }
    }, 2500);

    void ctx.ncm.waitForReady(15000).then((ready) => {
      if (!ready || !activeCtx || !activeCfg) return;

      const playing = activeCtx.ncm.getPlayingSong();
      currentTrackId = String(playing?.resourceTrackId ?? "");
      void ensureLyricsLoaded(activeCtx, activeCfg, currentTrackId);

      // Attach PlayProgress AFTER Redux store & native event adapter are initialized.
      disposers.push(
        activeCtx.ncm.onPlayProgress((seconds) => {
          if (activeCtx && activeCfg) {
            handleProgress(activeCtx, activeCfg, seconds);
          }
        }),
      );

      disposers.push(
        activeCtx.ncm.subscribe(
          (state) => {
            const p = state.playing as Record<string, unknown> | undefined;
            return String(p?.resourceTrackId ?? "");
          },
          (trackId) => {
            if (!activeCtx || !activeCfg || trackId === currentTrackId) return;
            currentTrackId = trackId;
            currentLines = [];
            lastLineIndex = -2;
            sendTrackHeader(activeCtx, activeCfg);
            if (trackId) {
              void ensureLyricsLoaded(activeCtx, activeCfg, trackId);
            }
          },
        ),
      );

      disposers.push(
        activeCtx.ncm.subscribe(
          (state) => {
            const p = state.playing as Record<string, unknown> | undefined;
            return p?.playingState;
          },
          (stateVal) => {
            if (!activeCtx || !activeCfg) return;
            if (stateVal === 2 && currentLines.length === 0 && currentTrackId) {
              void ensureLyricsLoaded(activeCtx, activeCfg, currentTrackId);
            }
          },
        ),
      );

      disposers.push(
        activeCtx.ncm.subscribe(
          (state) => state["async:lyric"],
          () => {
            if (!activeCtx || !activeCfg) return;
            refreshLyricsFromStore(activeCtx);
            if (Date.now() - lastProgressTickAt > 1500 && currentLines.length > 0) {
              pushCurrentFallbackLine(activeCtx, activeCfg);
            }
          },
        ),
      );

      disposers.push(
        activeCtx.ncm.subscribe(
          (state) => {
            const p = state.playing as Record<string, unknown> | undefined;
            return typeof p?.playingLyricLineNumber === "number"
              ? p.playingLyricLineNumber
              : -1;
          },
          (lineNo) => {
            if (!activeCtx || !activeCfg) return;
            if (Date.now() - lastProgressTickAt <= 1500) return;
            if (lineNo >= 0 && lineNo < currentLines.length) {
              lastLineIndex = lineNo;
              sendLine(activeCfg, currentLines[lineNo], currentLines[lineNo + 1] ?? null, -1);
            }
          },
        ),
      );
    });
  },
  onConfigChange(next) {
    activeCfg = next;
    lastLineIndex = -2;
    if (activeCtx) {
      void checkBackendHealth(activeCtx, next);
    }
  },
  deactivate() {
    cleanup();
    activeCtx = null;
    activeCfg = null;
  },
};
