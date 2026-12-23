import type {
  DisposeFn,
  NcmPlaylistSummary,
  TasselContext,
  TasselModule,
} from "../../runtime/src/types";

export interface TinyNcmConfig extends Record<string, unknown> {
  enabled: boolean;
  fontFamily: string;
  accentColor: string;
  hidePodcast: boolean;
  hideCommunity: boolean;
  hidePrivateFm: boolean;
  hideMyAudio: boolean;
  cleanHomeWithMyPlaylists: boolean;
}

const HOME_PLAYLISTS_ID = "tassel-home-playlists";
const HOME_HIDDEN_ATTR = "data-tassel-home-hidden";
const INITIAL_COLLAPSE_LIMIT = 18;
const ICON_HEADSET = `<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M12 1a9 9 0 0 0-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2a7 7 0 0 1 14 0v2h-4v8h3c1.66 0 3-1.34 3-3v-7a9 9 0 0 0-9-9z"/></svg>`;

let activeCtx: TasselContext<TinyNcmConfig> | null = null;
let styleDispose: DisposeFn | null = null;
let homeDisposers: DisposeFn[] = [];
let homeDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let lastRenderedSignature = "";
const expandedSections = new Set<string>();

function formatPlayCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "";
  if (count >= 100000000) return `${(count / 100000000).toFixed(1)}亿`;
  if (count >= 10000) return `${(count / 10000).toFixed(count >= 100000 ? 0 : 1)}万`;
  return String(Math.floor(count));
}

function playlistCoverUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\/[^/]*music\.126\.net\//i.test(trimmed) && trimmed.indexOf("?") === -1) {
    return `${trimmed}?param=300y300`;
  }
  return trimmed;
}

function buildCss(cfg: TinyNcmConfig): string {
  const rules: string[] = [];
  const font = cfg.fontFamily.trim();
  if (font) {
    rules.push(`
html, body, #root, button, input, select, textarea {
  font-family: ${font}, "Segoe UI Variable", "Microsoft YaHei UI", sans-serif !important;
}`);
  }

  const accent = cfg.accentColor.trim();
  if (accent) {
    rules.push(`
:root {
  --tassel-accent: ${accent};
  --themeColor: ${accent};
}`);
  }

  const hiddenSelectors: string[] = [];
  if (cfg.hidePodcast) hiddenSelectors.push("#left_nav_audio");
  if (cfg.hideCommunity) hiddenSelectors.push("#left_nav_community");
  if (cfg.hidePrivateFm) hiddenSelectors.push("#left_nav_privateFm");
  if (cfg.hideMyAudio) hiddenSelectors.push("#left_nav_myAudio");

  if (hiddenSelectors.length > 0) {
    rules.push(`
${hiddenSelectors.join(",\n")} {
  display: none !important;
}`);
  }

  if (cfg.cleanHomeWithMyPlaylists) {
    rules.push(`
[${HOME_HIDDEN_ATTR}="1"] {
  display: none !important;
}
#${HOME_PLAYLISTS_ID} {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-top: 8px;
  padding-bottom: 36px;
}
#${HOME_PLAYLISTS_ID} .thp-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
#${HOME_PLAYLISTS_ID} .thp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
#${HOME_PLAYLISTS_ID} .thp-title {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  font-size: 18px;
  font-weight: 700;
  color: var(--colorBlack1, #ffffff);
  letter-spacing: -0.2px;
}
#${HOME_PLAYLISTS_ID} .thp-count {
  font-size: 13px;
  font-weight: 500;
  color: var(--colorBlack5, rgba(255, 255, 255, 0.56));
}
#${HOME_PLAYLISTS_ID} .thp-toggle {
  appearance: none;
  border: 1px solid var(--colorBlack10, rgba(255, 255, 255, 0.14));
  background: var(--colorBlack11, rgba(255, 255, 255, 0.06));
  color: var(--colorBlack2, rgba(255, 255, 255, 0.85));
  font-size: 12px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease;
}
#${HOME_PLAYLISTS_ID} .thp-toggle:hover {
  background: var(--colorPrimary7, rgba(255, 183, 133, 0.16));
  border-color: var(--colorPrimary5, rgba(255, 183, 133, 0.4));
}
#${HOME_PLAYLISTS_ID} .thp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 20px 16px;
}
#${HOME_PLAYLISTS_ID} .thp-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  min-width: 0;
  background: none;
  border: none;
  padding: 0;
  text-align: left;
}
#${HOME_PLAYLISTS_ID} .thp-cover-wrap {
  position: relative;
  width: 100%;
  padding-top: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: var(--colorBlack11, rgba(255, 255, 255, 0.08));
}
#${HOME_PLAYLISTS_ID} .thp-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
#${HOME_PLAYLISTS_ID} .thp-card:hover .thp-cover {
  transform: scale(1.05);
}
#${HOME_PLAYLISTS_ID} .thp-badge {
  position: absolute;
  top: 7px;
  left: 8px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.38);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.2;
  backdrop-filter: blur(6px);
  font-variant-numeric: tabular-nums;
}
#${HOME_PLAYLISTS_ID} .thp-play-hint {
  position: absolute;
  right: 8px;
  bottom: 8px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--tassel-md3-primary-rgb, 236, 65, 65), 0.92);
  color: var(--tassel-md3-on-primary, #ffffff);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
  opacity: 0;
  transform: translateY(4px) scale(0.92);
  transition: opacity 180ms ease, transform 180ms ease;
}
#${HOME_PLAYLISTS_ID} .thp-card:hover .thp-play-hint {
  opacity: 1;
  transform: translateY(0) scale(1);
}
#${HOME_PLAYLISTS_ID} .thp-name {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--colorBlack1, #ffffff);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
#${HOME_PLAYLISTS_ID} .thp-card:hover .thp-name {
  color: var(--colorPrimary1, #ffb785);
}
`);
  }

  return rules.join("\n");
}

function clearHomeEnhancement(): void {
  if (homeDebounceTimer) {
    clearTimeout(homeDebounceTimer);
    homeDebounceTimer = null;
  }
  for (const d of homeDisposers) {
    try {
      d();
    } catch {
      // Ignore cleanup errors.
    }
  }
  homeDisposers = [];
  lastRenderedSignature = "";

  if (typeof document !== "undefined") {
    const existing = document.getElementById(HOME_PLAYLISTS_ID);
    if (existing) {
      existing.remove();
    }
    const hidden = document.querySelectorAll(`[${HOME_HIDDEN_ATTR}="1"]`);
    for (const el of Array.from(hidden)) {
      el.removeAttribute(HOME_HIDDEN_ATTR);
    }
  }
}

function findHomeRcmdSection(): { container: HTMLElement; rcmdSection: HTMLElement } | null {
  if (typeof document === "undefined") {
    return null;
  }
  const container = document.querySelector<HTMLElement>(".new-home-style");
  if (!container) {
    return null;
  }
  const children = Array.from(container.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.id !== HOME_PLAYLISTS_ID,
  );
  for (const child of children) {
    const hasHeading = Array.from(child.querySelectorAll("div, h2, h3, span, p")).some(
      (node) => node.children.length === 0 && node.textContent?.trim() === "推荐歌单",
    );
    if (hasHeading) {
      return { container, rcmdSection: child };
    }
  }
  return null;
}

function buildSectionElement(
  ctx: TasselContext<TinyNcmConfig>,
  sectionKey: string,
  title: string,
  playlists: NcmPlaylistSummary[],
): HTMLElement {
  const section = document.createElement("section");
  section.className = "thp-section";

  const header = document.createElement("div");
  header.className = "thp-header";
  const titleEl = document.createElement("div");
  titleEl.className = "thp-title";
  const textSpan = document.createElement("span");
  textSpan.textContent = title;
  const countSpan = document.createElement("span");
  countSpan.className = "thp-count";
  countSpan.textContent = String(playlists.length);
  titleEl.append(textSpan, countSpan);
  header.append(titleEl);

  const isExpanded = expandedSections.has(sectionKey);
  if (playlists.length > INITIAL_COLLAPSE_LIMIT) {
    const toggleBtn = document.createElement("button");
    toggleBtn.className = "thp-toggle";
    toggleBtn.type = "button";
    toggleBtn.textContent = isExpanded ? "收起" : `展开全部 (${playlists.length})`;
    toggleBtn.addEventListener("click", () => {
      if (expandedSections.has(sectionKey)) {
        expandedSections.delete(sectionKey);
      } else {
        expandedSections.add(sectionKey);
      }
      lastRenderedSignature = "";
      syncHomePlaylists(ctx);
    });
    header.append(toggleBtn);
  }

  const grid = document.createElement("div");
  grid.className = "thp-grid";
  const visible = isExpanded ? playlists : playlists.slice(0, INITIAL_COLLAPSE_LIMIT);

  for (const pl of visible) {
    const card = document.createElement("button");
    card.className = "thp-card";
    card.type = "button";
    card.title = pl.name;
    card.addEventListener("click", () => {
      ctx.ncm.navigate(`/playlist/${pl.id}`);
    });

    const coverWrap = document.createElement("div");
    coverWrap.className = "thp-cover-wrap";
    if (pl.coverImgUrl) {
      const img = document.createElement("img");
      img.className = "thp-cover";
      img.loading = "lazy";
      img.alt = "";
      img.src = playlistCoverUrl(pl.coverImgUrl);
      coverWrap.append(img);
    }

    const badgeText = pl.playCount > 0 ? formatPlayCount(pl.playCount) : pl.trackCount > 0 ? `${pl.trackCount}首` : "";
    if (badgeText) {
      const badge = document.createElement("span");
      badge.className = "thp-badge";
      badge.innerHTML = pl.playCount > 0 ? `${ICON_HEADSET}<span></span>` : `<span></span>`;
      const span = badge.querySelector("span");
      if (span) span.textContent = badgeText;
      coverWrap.append(badge);
    }

    const playHint = document.createElement("span");
    playHint.className = "thp-play-hint";
    playHint.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
    coverWrap.append(playHint);

    const nameEl = document.createElement("div");
    nameEl.className = "thp-name";
    nameEl.textContent = pl.name;

    card.append(coverWrap, nameEl);
    grid.append(card);
  }

  section.append(header, grid);
  return section;
}

function syncHomePlaylists(ctx: TasselContext<TinyNcmConfig>): void {
  const found = findHomeRcmdSection();
  if (!found) {
    return;
  }
  const { container, rcmdSection } = found;

  // Hide every native block after "推荐歌单" without removing React-managed DOM nodes.
  let sibling = rcmdSection.nextElementSibling;
  while (sibling) {
    if (sibling.id !== HOME_PLAYLISTS_ID) {
      if (sibling.getAttribute(HOME_HIDDEN_ATTR) !== "1") {
        sibling.setAttribute(HOME_HIDDEN_ATTR, "1");
      }
    }
    sibling = sibling.nextElementSibling;
  }

  const { created, collected } = ctx.ncm.getHostPlaylists();
  const sig = `${created.map((p) => `${p.id}:${p.name}`).join(",")}|${collected.map((p) => `${p.id}:${p.name}`).join(",")}|${Array.from(expandedSections).sort().join(",")}`;

  let hostEl = document.getElementById(HOME_PLAYLISTS_ID) as HTMLDivElement | null;
  if (!hostEl) {
    hostEl = document.createElement("div");
    hostEl.id = HOME_PLAYLISTS_ID;
    rcmdSection.after(hostEl);
    lastRenderedSignature = "";
  } else if (hostEl.parentElement !== container || hostEl.previousElementSibling !== rcmdSection) {
    rcmdSection.after(hostEl);
  }

  if (sig === lastRenderedSignature) {
    return;
  }
  lastRenderedSignature = sig;

  const sections: HTMLElement[] = [];
  if (created.length > 0) {
    sections.push(buildSectionElement(ctx, "created", "创建的歌单", created));
  }
  if (collected.length > 0) {
    sections.push(buildSectionElement(ctx, "collected", "收藏的歌单", collected));
  }
  hostEl.replaceChildren(...sections);
}

function setupHomeEnhancement(ctx: TasselContext<TinyNcmConfig>): void {
  clearHomeEnhancement();
  if (typeof document === "undefined" || !document.body) {
    return;
  }

  const scheduleSync = () => {
    if (homeDebounceTimer) {
      clearTimeout(homeDebounceTimer);
    }
    homeDebounceTimer = setTimeout(() => {
      homeDebounceTimer = null;
      syncHomePlaylists(ctx);
    }, 120);
  };

  syncHomePlaylists(ctx);
  homeDisposers.push(
    ctx.dom.observe(document.body, { childList: true, subtree: true }, scheduleSync),
  );
  void ctx.ncm.waitForReady(15000).then((ready) => {
    if (!ready || !activeCtx) return;
    syncHomePlaylists(ctx);
    homeDisposers.push(
      ctx.ncm.subscribe(
        (state) => state["async:hostResource"],
        () => scheduleSync(),
      ),
    );
  });
}

function apply(ctx: TasselContext<TinyNcmConfig>, cfg: TinyNcmConfig): void {
  if (styleDispose) {
    styleDispose();
    styleDispose = null;
  }
  const css = buildCss(cfg);
  if (css) {
    styleDispose = ctx.style.inject(css);
  }

  if (cfg.cleanHomeWithMyPlaylists) {
    setupHomeEnhancement(ctx);
  } else {
    clearHomeEnhancement();
  }
}

export const tinyNcmModule: TasselModule<TinyNcmConfig> = {
  id: "tiny-ncm",
  name: "界面精简 (TinyNCM)",
  description: "自定义字体、强调色、隐藏左侧无用入口，并可将推荐页下方替换为我的歌单。",
  pages: ["main"],
  defaultConfig: {
    enabled: true,
    fontFamily: "",
    accentColor: "",
    hidePodcast: false,
    hideCommunity: false,
    hidePrivateFm: false,
    hideMyAudio: false,
    cleanHomeWithMyPlaylists: true,
  },
  configSchema: [
    {
      key: "fontFamily",
      label: "全局字体",
      type: "string",
      placeholder: '例如："HarmonyOS Sans SC"',
    },
    { key: "accentColor", label: "强调色变量", type: "color" },
    { key: "hidePodcast", label: "隐藏「播客」", type: "boolean" },
    { key: "hideCommunity", label: "隐藏「社区」", type: "boolean" },
    { key: "hidePrivateFm", label: "隐藏「私人漫游」", type: "boolean" },
    { key: "hideMyAudio", label: "隐藏「我的播客」", type: "boolean" },
    {
      key: "cleanHomeWithMyPlaylists",
      label: "推荐页精简（替换为我的歌单）",
      type: "boolean",
    },
  ],
  activate(ctx) {
    activeCtx = ctx;
    apply(ctx, ctx.config.get());
  },
  onConfigChange(next) {
    if (activeCtx) {
      apply(activeCtx, next);
    }
  },
  deactivate() {
    clearHomeEnhancement();
    if (styleDispose) {
      styleDispose();
      styleDispose = null;
    }
    activeCtx = null;
  },
};
