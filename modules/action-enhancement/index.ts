import type { TasselContext, TasselModule } from "../../runtime/src/types";

export interface ActionEnhancementConfig extends Record<string, unknown> {
  enabled: boolean;
  pasteLinkSearch: boolean;
  wheelVolume: boolean;
  volumeStep: number;
  copySongIdHotkey: boolean;
}

const SONG_URL_RE =
  /music\.163\.com\/(?:#\/)?song(?:\?[^\s]*?\bid=|\/)(\d+)/i;

let cleanupFns: Array<() => void> = [];

function showToast(message: string): void {
  const existing = document.getElementById("tassel-toast");
  if (existing) {
    existing.remove();
  }
  const el = document.createElement("div");
  el.id = "tassel-toast";
  el.textContent = message;
  Object.assign(el.style, {
    position: "fixed",
    left: "50%",
    bottom: "96px",
    transform: "translateX(-50%)",
    zIndex: "2147483645",
    padding: "8px 16px",
    borderRadius: "999px",
    background: "rgba(24, 26, 34, 0.92)",
    border: "1px solid rgba(255, 255, 255, 0.14)",
    color: "#f9fafb",
    fontSize: "12px",
    fontFamily: '"Segoe UI", "Microsoft YaHei UI", sans-serif',
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
    pointerEvents: "none",
    transition: "opacity 180ms ease",
  });
  document.body.append(el);
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 220);
  }, 1600);
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  return el instanceof HTMLElement && el.isContentEditable;
}

function fillSearchAndSubmit(query: string): boolean {
  const input = document.querySelector<HTMLInputElement>(
    'input[type="search"].cmd-input, input[type="search"]',
  );
  if (!input) {
    return false;
  }
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  if (setter) {
    setter.call(input, query);
  } else {
    input.value = query;
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.focus();
  input.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      code: "Enter",
      keyCode: 13,
      which: 13,
      bubbles: true,
      cancelable: true,
    }),
  );
  return true;
}

function isVolumeWheelTarget(e: WheelEvent): boolean {
  const target = e.target as Element | null;
  if (target?.closest('[class*="volume" i], [title*="音量"], [aria-label*="音量"]')) {
    return true;
  }
  // Fallback: bottom-right player bar control zone (NCM 3.1.33 bottom bar height ~76-84px)
  const inBottomBar = e.clientY >= window.innerHeight - 84;
  const inRightZone = e.clientX >= window.innerWidth - 280;
  return inBottomBar && inRightZone;
}

export const actionEnhancementModule: TasselModule<ActionEnhancementConfig> = {
  id: "action-enhancement",
  name: "操作增强",
  description: "粘贴歌曲链接自动搜索、底部音量区滚轮调音、Ctrl+Shift+C 复制当前歌曲 ID。",
  pages: ["main"],
  defaultConfig: {
    enabled: true,
    pasteLinkSearch: true,
    wheelVolume: true,
    volumeStep: 0.05,
    copySongIdHotkey: true,
  },
  configSchema: [
    { key: "pasteLinkSearch", label: "粘贴歌曲链接自动搜索", type: "boolean" },
    { key: "wheelVolume", label: "音量区滚轮调节音量", type: "boolean" },
    { key: "volumeStep", label: "滚轮音量步长", type: "number", min: 0.01, max: 0.15, step: 0.01 },
    { key: "copySongIdHotkey", label: "Ctrl+Shift+C 复制歌曲 ID", type: "boolean" },
  ],
  activate(ctx: TasselContext<ActionEnhancementConfig>) {
    const onPaste = (e: ClipboardEvent) => {
      if (!ctx.config.get().pasteLinkSearch) return;
      if (isEditableElement(document.activeElement)) return;
      const text = e.clipboardData?.getData("text/plain")?.trim() ?? "";
      const match = text.match(SONG_URL_RE);
      if (!match) return;
      const songId = match[1];
      if (fillSearchAndSubmit(songId)) {
        e.preventDefault();
        showToast(`已搜索歌曲 ID: ${songId}`);
        ctx.log.info(`Paste-link search triggered for songId=${songId}`);
      }
    };

    const onWheel = (e: WheelEvent) => {
      const cfg = ctx.config.get();
      if (!cfg.wheelVolume) return;
      if (!isVolumeWheelTarget(e)) return;
      e.preventDefault();
      e.stopPropagation();
      const flag = e.deltaY < 0 ? 1 : -1;
      ctx.ncm.dispatch({
        type: "playing/stepVolume",
        payload: { flag, step: cfg.volumeStep },
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!ctx.config.get().copySongIdHotkey) return;
      if (!(e.ctrlKey && e.shiftKey && e.code === "KeyC")) return;
      const selection = window.getSelection()?.toString() ?? "";
      if (selection.length > 0) return;
      const song = ctx.ncm.getPlayingSong();
      const id = song?.resourceTrackId;
      if (typeof id === "string" || typeof id === "number") {
        const text = String(id);
        void navigator.clipboard?.writeText(text).then(() => {
          showToast(`已复制歌曲 ID: ${text}`);
        });
        e.preventDefault();
      }
    };

    window.addEventListener("paste", onPaste, true);
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKeyDown);

    cleanupFns = [
      () => window.removeEventListener("paste", onPaste, true),
      () => window.removeEventListener("wheel", onWheel, true),
      () => window.removeEventListener("keydown", onKeyDown),
    ];
  },
  deactivate() {
    for (const fn of cleanupFns) {
      fn();
    }
    cleanupFns = [];
  },
};
