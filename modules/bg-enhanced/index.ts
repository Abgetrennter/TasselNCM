import type { DisposeFn, TasselContext, TasselModule } from "../../runtime/src/types";

export interface BgEnhancedConfig extends Record<string, unknown> {
  enabled: boolean;
  mediaPath: string;
  opacity: number;
  blurPx: number;
  brightness: number;
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v)$/i;
const BG_LAYER_ID = "tassel-bg-layer";

let activeCtx: TasselContext<BgEnhancedConfig> | null = null;
let layerEl: HTMLDivElement | null = null;
let styleDispose: DisposeFn | null = null;
let lastRegisteredPath = "";
let lastRegisteredUrl = "";

function clearLayer(): void {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.removeAttribute("data-tassel-bg");
  }
  if (layerEl) {
    layerEl.remove();
    layerEl = null;
  }
  if (styleDispose) {
    styleDispose();
    styleDispose = null;
  }
}

async function renderBackground(
  ctx: TasselContext<BgEnhancedConfig>,
  cfg: BgEnhancedConfig,
): Promise<void> {
  const path = (cfg.mediaPath ?? "").trim();
  if (!path) {
    clearLayer();
    return;
  }

  let url = lastRegisteredUrl;
  if (path !== lastRegisteredPath || !url) {
    const reg = await ctx.media.register(path);
    lastRegisteredPath = path;
    lastRegisteredUrl = reg.url;
    url = reg.url;
  }

  if (!layerEl) {
    const parent = document.body ?? document.documentElement;
    if (!parent) {
      return;
    }
    layerEl = document.createElement("div");
    layerEl.id = BG_LAYER_ID;
    parent.prepend(layerEl);
  }

  const isVideo = VIDEO_EXT_RE.test(path);
  const existingChild = layerEl.firstElementChild;
  const expectedTag = isVideo ? "VIDEO" : "IMG";
  let mediaEl: HTMLElement;
  if (existingChild && existingChild.tagName === expectedTag) {
    mediaEl = existingChild as HTMLElement;
  } else {
    layerEl.replaceChildren();
    if (isVideo) {
      const video = document.createElement("video");
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      mediaEl = video;
    } else {
      mediaEl = document.createElement("img");
    }
    layerEl.append(mediaEl);
  }

  if (mediaEl.getAttribute("src") !== url) {
    mediaEl.setAttribute("src", url);
  }

  const css = `
#${BG_LAYER_ID} {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}
#${BG_LAYER_ID} > img,
#${BG_LAYER_ID} > video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: ${cfg.opacity};
  filter: blur(${cfg.blurPx}px) brightness(${cfg.brightness});
  transform: scale(1.04);
}
#root, #app {
  position: relative;
  z-index: 1;
  background-color: transparent !important;
}
[class*="AppEle_"],
[class*="RightContainer_"],
#page_pc_main_tab,
#page_pc_main_nav,
#page_pc_home {
  background-color: transparent !important;
}
#page_pc_main_tab {
  background-color: rgba(16, 18, 24, 0.28) !important;
}
[class*="RightContainer_"] {
  background-color: rgba(14, 16, 22, 0.22) !important;
}
`;
  if (styleDispose) {
    styleDispose();
  }
  styleDispose = ctx.style.inject(css);
  document.documentElement.setAttribute("data-tassel-bg", "on");
}

export const bgEnhancedModule: TasselModule<BgEnhancedConfig> = {
  id: "bg-enhanced",
  name: "自定义背景",
  description: "支持本地图片与视频（HTTP Range 流式播放），可调模糊、透明度与亮度。",
  pages: ["main"],
  defaultConfig: {
    enabled: false,
    mediaPath: "",
    opacity: 0.35,
    blurPx: 8,
    brightness: 0.75,
  },
  configSchema: [
    {
      key: "mediaPath",
      label: "背景文件",
      type: "file",
      dialogTitle: "选择背景图片或视频",
      filters: [
        { name: "图片与视频", pattern: "*.png;*.jpg;*.jpeg;*.webp;*.gif;*.avif;*.mp4;*.webm;*.mov" },
        { name: "所有文件", pattern: "*.*" },
      ],
    },
    { key: "opacity", label: "不透明度", type: "number", min: 0.05, max: 1, step: 0.05 },
    { key: "blurPx", label: "模糊半径", type: "number", min: 0, max: 40, step: 1, unit: "px" },
    { key: "brightness", label: "亮度", type: "number", min: 0.2, max: 1.5, step: 0.05 },
  ],
  async activate(ctx) {
    activeCtx = ctx;
    await renderBackground(ctx, ctx.config.get());
  },
  async onConfigChange(next) {
    if (activeCtx) {
      await renderBackground(activeCtx, next);
    }
  },
  deactivate() {
    clearLayer();
    activeCtx = null;
  },
};
