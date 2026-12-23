import type {
  DisposeFn,
  NcmApi,
  NcmPlaybackState,
  NcmPlaylistSummary,
  NcmStoreInspection,
  ReduxStore,
} from "../types";

interface RouterHistoryLike {
  push(pathname: string): void;
  location?: { pathname?: string };
}

const PLAYBACK_STATE_BY_CODE: Record<number, NcmPlaybackState> = {
  [-1]: "End",
  0: "Stop",
  1: "Pause",
  2: "Playing",
};

interface FiberNode {
  memoizedProps?: {
    store?: unknown;
    history?: unknown;
    value?: { store?: unknown; history?: unknown };
  };
  stateNode?: {
    store?: unknown;
    history?: unknown;
  };
  child?: FiberNode | null;
  sibling?: FiberNode | null;
}

function isRouterHistory(candidate: unknown): candidate is RouterHistoryLike {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.push === "function" &&
    Boolean(obj.location) &&
    typeof obj.location === "object"
  );
}

function findHistoryFromFiber(root: FiberNode, maxNodes = 500): RouterHistoryLike | null {
  const queue: FiberNode[] = [root];
  for (let i = 0; i < queue.length && i < maxNodes; i += 1) {
    const node = queue[i];
    const candidates = [
      node.memoizedProps?.history,
      node.memoizedProps?.value?.history,
      node.stateNode?.history,
    ];
    for (const candidate of candidates) {
      if (isRouterHistory(candidate)) {
        return candidate;
      }
    }
    if (node.child) {
      queue.push(node.child);
    }
    if (node.sibling) {
      queue.push(node.sibling);
    }
  }
  return null;
}

function discoverRouterHistory(): RouterHistoryLike | null {
  if (typeof document === "undefined" || !document.body) {
    return null;
  }
  const roots: Element[] = [];
  for (const id of ["root", "app", "main"]) {
    const el = document.getElementById(id);
    if (el) {
      roots.push(el);
    }
  }
  for (const child of Array.from(document.body.children)) {
    if (!roots.includes(child)) {
      roots.push(child);
    }
  }
  for (const el of roots) {
    const rootFiber = getRootFiber(el);
    if (!rootFiber) continue;
    const history = findHistoryFromFiber(rootFiber);
    if (history) {
      return history;
    }
  }
  return null;
}

function normalizePlaylistArray(raw: unknown): NcmPlaylistSummary[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const out: NcmPlaylistSummary[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const id = rec.id !== undefined && rec.id !== null ? String(rec.id).trim() : "";
    const name = typeof rec.name === "string" ? rec.name.trim() : "";
    if (!id || !name) continue;
    const coverImgUrl =
      typeof rec.coverImgUrl === "string"
        ? rec.coverImgUrl
        : typeof rec.picUrl === "string"
          ? rec.picUrl
          : "";
    const playCount = typeof rec.playCount === "number" && Number.isFinite(rec.playCount)
      ? rec.playCount
      : 0;
    const trackCount = typeof rec.trackCount === "number" && Number.isFinite(rec.trackCount)
      ? rec.trackCount
      : 0;
    const specialType = typeof rec.specialType === "number" ? rec.specialType : undefined;
    out.push({ id, name, coverImgUrl, playCount, trackCount, specialType });
  }
  return out;
}

function isReduxStore(candidate: unknown): candidate is ReduxStore {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.getState === "function" &&
    typeof obj.dispatch === "function" &&
    typeof obj.subscribe === "function"
  );
}

function getRootFiber(el: Element): FiberNode | null {
  const record = el as unknown as Record<string, unknown>;
  const keys = Object.keys(record);
  for (const key of keys) {
    if (key === "_reactRootContainer") {
      const container = record[key] as
        | { _internalRoot?: { current?: FiberNode } }
        | undefined;
      if (container?._internalRoot?.current) {
        return container._internalRoot.current;
      }
    }
    if (
      key.startsWith("__reactContainer$") ||
      key.startsWith("__reactFiber$") ||
      key.startsWith("__reactInternalInstance$")
    ) {
      const fiber = record[key] as FiberNode | undefined;
      if (fiber && typeof fiber === "object") {
        return fiber;
      }
    }
  }
  return null;
}

function findStoreFromFiber(root: FiberNode, maxNodes = 300): ReduxStore | null {
  const queue: FiberNode[] = [root];
  for (let i = 0; i < queue.length && i < maxNodes; i += 1) {
    const node = queue[i];
    const candidates = [
      node.memoizedProps?.store,
      node.memoizedProps?.value?.store,
      node.stateNode?.store,
    ];
    for (const candidate of candidates) {
      if (isReduxStore(candidate)) {
        return candidate;
      }
    }
    if (node.child) {
      queue.push(node.child);
    }
    if (node.sibling) {
      queue.push(node.sibling);
    }
  }
  return null;
}

function discoverReduxStore(): ReduxStore | null {
  if (typeof document === "undefined" || !document.body) {
    return null;
  }
  const roots: Element[] = [];
  for (const id of ["root", "app", "main"]) {
    const el = document.getElementById(id);
    if (el) {
      roots.push(el);
    }
  }
  for (const child of Array.from(document.body.children)) {
    if (!roots.includes(child)) {
      roots.push(child);
    }
  }

  for (const el of roots) {
    const rootFiber = getRootFiber(el);
    if (!rootFiber) {
      continue;
    }
    const store = findStoreFromFiber(rootFiber);
    if (store) {
      return store;
    }
  }
  return null;
}

export function createNcmApi(
  storeResolver: () => ReduxStore | null = discoverReduxStore,
  historyResolver: () => RouterHistoryLike | null = discoverRouterHistory,
): NcmApi {
  let cachedStore: ReduxStore | null = null;
  let cachedHistory: RouterHistoryLike | null = null;
  const playProgressListeners = new Set<(seconds: number) => void>();
  let progressChannelAttached = false;
  let progressAttachTimer: ReturnType<typeof setInterval> | null = null;

  const getStore = (): ReduxStore | null => {
    if (cachedStore) {
      return cachedStore;
    }
    const found = storeResolver();
    if (found) {
      cachedStore = found;
    }
    return cachedStore;
  };

  const toFiniteNumber = (value: unknown): number | null => {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
    return null;
  };

  const emitProgress = (seconds: number): void => {
    for (const listener of playProgressListeners) {
      try {
        listener(seconds);
      } catch {
        // Isolate subscriber errors so other listeners keep receiving ticks.
      }
    }
  };

  const markAsPcNew = <T extends (...args: unknown[]) => void>(fn: T): T => {
    Object.defineProperty(fn, "_from", {
      get: () => "pc-new",
      enumerable: false,
      configurable: true,
    });
    return fn;
  };

  const onPlayProgressDispatcher = markAsPcNew((...args: unknown[]) => {
    // NCM 3.1.33 audioplayer.onPlayProgress sends (playId, currentSeconds, cacheProgress, force)
    const seconds = toFiniteNumber(args[1]) ?? toFiniteNumber(args[0]);
    if (seconds !== null) {
      emitProgress(seconds);
    }
  });

  const onSeekDispatcher = markAsPcNew((...args: unknown[]) => {
    // NCM 3.1.33 audioplayer.onSeek exposes target seconds at args[3]
    const seconds = toFiniteNumber(args[3]) ?? toFiniteNumber(args[1]);
    if (seconds !== null) {
      emitProgress(seconds);
    }
  });

  const attachNativeProgressChannel = (): boolean => {
    if (progressChannelAttached) {
      return true;
    }
    if (typeof window === "undefined" || getStore() === null) {
      return false;
    }
    const registerCall = window.channel?.registerCall;
    // Wait until LegacyHacker.hackWindowChannelRegisterCall(true) has wrapped window.channel.registerCall
    // so our "pc-new" slot coexists with NCM's own "websdk" slot without colliding.
    if (typeof registerCall !== "function" || registerCall.__HACKED__ !== true) {
      return false;
    }
    registerCall.call(window.channel, "audioplayer.onPlayProgress", onPlayProgressDispatcher);
    registerCall.call(window.channel, "audioplayer.onSeek", onSeekDispatcher);
    progressChannelAttached = true;
    if (progressAttachTimer) {
      clearInterval(progressAttachTimer);
      progressAttachTimer = null;
    }
    return true;
  };

  return {
    isReady(): boolean {
      return getStore() !== null;
    },

    async waitForReady(timeoutMs = 15000): Promise<boolean> {
      if (getStore()) {
        return true;
      }
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        if (getStore()) {
          return true;
        }
      }
      return false;
    },

    getState(): Record<string, unknown> | null {
      try {
        const store = getStore();
        if (!store) {
          return null;
        }
        const state = store.getState();
        return state && typeof state === "object" ? state : null;
      } catch {
        return null;
      }
    },

    getPlayingSong(): Record<string, unknown> | null {
      const state = this.getState();
      const playing = state?.playing;
      return playing && typeof playing === "object"
        ? (playing as Record<string, unknown>)
        : null;
    },

    getPlayingStateCode(): number | null {
      const playing = this.getPlayingSong();
      return typeof playing?.playingState === "number"
        ? playing.playingState
        : null;
    },

    getPlayingState(): NcmPlaybackState | null {
      const playing = this.getPlayingSong();
      const raw = playing?.playingState;
      if (typeof raw === "number") {
        return PLAYBACK_STATE_BY_CODE[raw] ?? null;
      }
      if (
        raw === "End" ||
        raw === "Stop" ||
        raw === "Pause" ||
        raw === "Playing"
      ) {
        return raw;
      }
      return null;
    },

    getPlayingList(): Record<string, unknown> | null {
      const state = this.getState();
      const list = state?.playingList;
      return list && typeof list === "object"
        ? (list as Record<string, unknown>)
        : null;
    },

    getLyricState(): Record<string, unknown> | null {
      const state = this.getState();
      const lyric = state?.["async:lyric"];
      return lyric && typeof lyric === "object"
        ? (lyric as Record<string, unknown>)
        : null;
    },

    getResourceName(): string | null {
      const playing = this.getPlayingSong();
      return typeof playing?.resourceName === "string"
        ? playing.resourceName
        : null;
    },

    getResourceArtists(): unknown[] | null {
      const playing = this.getPlayingSong();
      return Array.isArray(playing?.resourceArtists)
        ? playing.resourceArtists
        : null;
    },

    getHostPlaylists(): {
      created: NcmPlaylistSummary[];
      collected: NcmPlaylistSummary[];
    } {
      const state = this.getState();
      const hr = state?.["async:hostResource"];
      if (!hr || typeof hr !== "object") {
        return { created: [], collected: [] };
      }
      const rec = hr as Record<string, unknown>;
      return {
        created: normalizePlaylistArray(rec.createPlaylist),
        collected: normalizePlaylistArray(rec.favPlaylist),
      };
    },

    navigate(pathname: string): boolean {
      const target = String(pathname ?? "").trim();
      if (!target) {
        return false;
      }
      try {
        if (!cachedHistory) {
          cachedHistory = historyResolver();
        }
        if (!cachedHistory) {
          return false;
        }
        cachedHistory.push(target);
        return true;
      } catch {
        return false;
      }
    },

    dispatch(action: unknown): unknown {
      const store = getStore();
      return store ? store.dispatch(action) : undefined;
    },

    requestLyricsRefresh(): void {
      this.dispatch({ type: "async:lyric/fetchLyric", payload: { force: false } });
    },

    onPlayProgress(callback: (seconds: number) => void): DisposeFn {
      if (typeof window === "undefined") {
        return () => {};
      }
      playProgressListeners.add(callback);

      if (!progressChannelAttached && !attachNativeProgressChannel() && !progressAttachTimer) {
        let attempts = 0;
        progressAttachTimer = setInterval(() => {
          attempts += 1;
          if (attachNativeProgressChannel() || attempts >= 150) {
            if (progressAttachTimer) {
              clearInterval(progressAttachTimer);
              progressAttachTimer = null;
            }
          }
        }, 200);
      }

      return () => {
        playProgressListeners.delete(callback);
      };
    },

    subscribe<T>(
      selector: (state: Record<string, unknown>) => T,
      onChange: (next: T, prev: T) => void,
    ): DisposeFn {
      const store = getStore();
      if (!store) {
        return () => {};
      }
      let prev = selector(store.getState());
      const unsubscribe = store.subscribe(() => {
        const next = selector(store.getState());
        if (!Object.is(next, prev)) {
          const previous = prev;
          prev = next;
          onChange(next, previous);
        }
      });
      return unsubscribe;
    },

    inspectStore(): NcmStoreInspection {
      const store = getStore();
      if (!store) {
        return {
          available: false,
          methodNames: [],
          topKeys: [],
          playingKeys: [],
          lyricKeys: [],
        };
      }
      const methodNames = Object.keys(store).filter(
        (k) => typeof (store as unknown as Record<string, unknown>)[k] === "function",
      );
      const state = this.getState();
      const playing = this.getPlayingSong();
      const lyric = this.getLyricState();

      return {
        available: true,
        methodNames,
        topKeys: state ? Object.keys(state) : [],
        playingKeys: playing ? Object.keys(playing) : [],
        lyricKeys: lyric ? Object.keys(lyric) : [],
      };
    },
  };
}
