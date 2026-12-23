import type {
  DisposeFn,
  NcmApi,
  NcmPlaybackState,
  NcmStoreInspection,
  ReduxStore,
} from "../types";

const PLAYBACK_STATE_BY_CODE: Record<number, NcmPlaybackState> = {
  [-1]: "End",
  0: "Stop",
  1: "Pause",
  2: "Playing",
};

interface FiberNode {
  memoizedProps?: {
    store?: unknown;
    value?: { store?: unknown };
  };
  stateNode?: {
    store?: unknown;
  };
  child?: FiberNode | null;
  sibling?: FiberNode | null;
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
): NcmApi {
  let cachedStore: ReduxStore | null = null;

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
      const handler = (...args: unknown[]) => {
        // NCM 3.1.33 audioplayer.onPlayProgress sends (playId, currentSeconds, cacheProgress, force)
        let seconds: number | null = null;
        if (typeof args[1] === "number") {
          seconds = args[1];
        } else if (typeof args[1] === "string" && args[1].trim() !== "") {
          const parsed = Number(args[1]);
          if (Number.isFinite(parsed)) seconds = parsed;
        } else if (typeof args[0] === "number") {
          seconds = args[0];
        }
        if (seconds !== null && Number.isFinite(seconds)) {
          callback(seconds);
        }
      };

      let disposed = false;
      let attachedTarget: {
        appendRegisterCall?: (n: string, ns: string, fn: (...a: unknown[]) => void) => void;
        removeRegisterCall?: (n: string, ns: string, fn: (...a: unknown[]) => void) => void;
      } | null = null;
      let retryTimer: ReturnType<typeof setInterval> | null = null;

      const tryAttach = (): boolean => {
        if (disposed || attachedTarget) {
          return true;
        }
        // Wait until the Redux store is mounted so LegacyHacker has finished binding native events.
        if (!this.isReady()) {
          return false;
        }
        const candidates = [window.legacyNativeCmder, window.dbg?.Command];
        for (const candidate of candidates) {
          if (candidate && typeof candidate.appendRegisterCall === "function") {
            candidate.appendRegisterCall("PlayProgress", "audioplayer", handler);
            attachedTarget = candidate;
            return true;
          }
        }
        return false;
      };

      if (!tryAttach()) {
        let attempts = 0;
        retryTimer = setInterval(() => {
          attempts += 1;
          if (tryAttach() || attempts >= 75) {
            if (retryTimer) {
              clearInterval(retryTimer);
              retryTimer = null;
            }
          }
        }, 200);
      }

      return () => {
        disposed = true;
        if (retryTimer) {
          clearInterval(retryTimer);
          retryTimer = null;
        }
        if (attachedTarget && typeof attachedTarget.removeRegisterCall === "function") {
          attachedTarget.removeRegisterCall("PlayProgress", "audioplayer", handler);
        }
        attachedTarget = null;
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
