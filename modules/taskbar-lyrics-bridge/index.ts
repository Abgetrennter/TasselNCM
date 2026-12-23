import {
  evaluateLyricProgress,
  extractLyricsFromReduxState,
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
let currentTrackId = "";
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

function refreshLyricsFromStore(ctx: TasselContext<TaskbarLyricsConfig>): void {
  const lyricSlice = ctx.ncm.getLyricState();
  currentLines = extractLyricsFromReduxState(lyricSlice);
  lastLineIndex = -2;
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
      refreshLyricsFromStore(ctx);
      sendTrackHeader(ctx, cfg);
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
  if (!backendOnline || currentLines.length === 0) {
    return;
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

  let extra = "";
  let extraProgress = -1;
  switch (cfg.extraMode) {
    case "translation":
      if (progress.current.translated) {
        extra = progress.current.translated;
        extraProgress = cfg.karaoke ? progress.basicProgress : -1;
      } else {
        extra = progress.next?.original ?? "";
      }
      break;
    case "romaji":
      if (progress.current.romaji) {
        extra = progress.current.romaji;
        extraProgress = cfg.karaoke ? progress.basicProgress : -1;
      } else if (progress.current.translated) {
        extra = progress.current.translated;
        extraProgress = cfg.karaoke ? progress.basicProgress : -1;
      } else {
        extra = progress.next?.original ?? "";
      }
      break;
    case "nextLine":
      extra = progress.next?.original ?? "";
      break;
    case "none":
    default:
      extra = "";
      break;
  }

  void postLyrics(cfg.port, {
    basic: progress.current.original,
    extra,
    basic_progress: cfg.karaoke ? progress.basicProgress : -1,
    extra_progress: extraProgress,
  });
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
  currentTrackId = "";
}

export const taskbarLyricsBridgeModule: TasselModule<TaskbarLyricsConfig> = {
  id: "taskbar-lyrics-bridge",
  name: "任务栏歌词桥接",
  description: "直接复用网易云 Redux 歌词与进度，向 Taskbar-Lyrics 后端 (127.0.0.1:27232) 推送逐字歌词。",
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

    disposers.push(
      ctx.ncm.onPlayProgress((seconds) => {
        if (activeCtx && activeCfg) {
          handleProgress(activeCtx, activeCfg, seconds);
        }
      }),
    );

    void ctx.ncm.waitForReady(15000).then((ready) => {
      if (!ready || !activeCtx) return;
      refreshLyricsFromStore(activeCtx);

      disposers.push(
        activeCtx.ncm.subscribe(
          (state) => {
            const playing = state.playing as Record<string, unknown> | undefined;
            return String(playing?.resourceTrackId ?? "");
          },
          (trackId) => {
            if (!activeCtx || !activeCfg || trackId === currentTrackId) return;
            currentTrackId = trackId;
            currentLines = [];
            lastLineIndex = -2;
            sendTrackHeader(activeCtx, activeCfg);
            if (trackId) {
              activeCtx.ncm.requestLyricsRefresh();
            }
          },
        ),
      );

      disposers.push(
        activeCtx.ncm.subscribe(
          (state) => state["async:lyric"],
          () => {
            if (activeCtx) {
              refreshLyricsFromStore(activeCtx);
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
