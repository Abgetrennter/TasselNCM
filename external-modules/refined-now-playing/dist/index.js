var __tasselModuleExport = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // ../external-modules/refined-now-playing/src/index.ts
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });
  var HOST_ID = "tassel-rnp-host";
  var BG_CYCLE = [
    "fluid",
    "coverBlur",
    "solid"
  ];
  var BG_LABEL = {
    fluid: "\u6D41\u5149",
    coverBlur: "\u6A21\u7CCA\u5C01\u9762",
    solid: "\u7EAF\u8272\u6E10\u53D8"
  };
  var ICON_PREV = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>`;
  var ICON_NEXT = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`;
  var ICON_PLAY = `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
  var ICON_PAUSE = `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
  var ICON_DOWN = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>`;
  var ICON_SPARK = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm1 13.93V17a1 1 0 0 1-2 0v-.07A5 5 0 0 1 7.07 13H7a1 1 0 0 1 0-2h.07A5 5 0 0 1 11 7.07V7a1 1 0 0 1 2 0v.07A5 5 0 0 1 16.93 11H17a1 1 0 0 1 0 2h-.07A5 5 0 0 1 13 16.93z"/></svg>`;
  var RNP_CSS = `
:host {
  all: initial;
  font-family: "Segoe UI Variable", "Segoe UI", "Microsoft YaHei UI", sans-serif;
  color: #f5f5f7;
}
*, *::before, *::after {
  box-sizing: border-box;
}
.trigger {
  position: fixed;
  right: 22px;
  bottom: 92px;
  z-index: 8990;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(var(--rnp-surface-rgb, 20, 20, 26), 0.72);
  color: #f5f5f7;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.2px;
  cursor: pointer;
  backdrop-filter: blur(16px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.32);
  opacity: 0.68;
  transition: opacity 180ms ease, transform 180ms ease, border-color 180ms ease, background 180ms ease;
}
.trigger:hover {
  opacity: 1;
  transform: translateY(-2px);
  border-color: rgba(var(--rnp-primary-rgb, 236, 65, 65), 0.6);
  background: rgba(var(--rnp-surface-rgb, 20, 20, 26), 0.9);
}
.trigger.hidden {
  display: none;
}
.overlay {
  position: fixed;
  inset: 0;
  z-index: 9000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  opacity: 0;
  pointer-events: none;
  transform: translateY(18px) scale(0.99);
  transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
  background: #101116;
}
.overlay.open {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0) scale(1);
}

/* Backgrounds */
.bg-layer {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  background: linear-gradient(145deg, rgba(var(--rnp-surface-rgb, 18, 19, 26), 1), #0b0c10);
}
.bg-cover {
  position: absolute;
  inset: -10%;
  width: 120%;
  height: 120%;
  object-fit: cover;
  opacity: 0.42;
  filter: blur(72px) saturate(1.35) brightness(0.6);
  transition: opacity 400ms ease, filter 400ms ease;
}
.bg-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.55;
  will-change: transform;
  mix-blend-mode: screen;
}
.bg-blob.b1 {
  width: 58vw;
  height: 58vw;
  left: -14vw;
  top: -16vw;
  background: radial-gradient(circle, rgba(var(--rnp-primary-rgb, 180, 120, 255), 0.78) 0%, transparent 70%);
  animation: rnpDrift1 22s ease-in-out infinite alternate;
}
.bg-blob.b2 {
  width: 52vw;
  height: 52vw;
  right: -12vw;
  bottom: -18vw;
  background: radial-gradient(circle, rgba(var(--rnp-tertiary-rgb, 96, 180, 255), 0.65) 0%, transparent 70%);
  animation: rnpDrift2 26s ease-in-out infinite alternate;
}
.bg-blob.b3 {
  width: 46vw;
  height: 46vw;
  left: 28vw;
  top: 22vh;
  background: radial-gradient(circle, rgba(var(--rnp-secondary-rgb, 255, 130, 160), 0.46) 0%, transparent 70%);
  animation: rnpDrift3 19s ease-in-out infinite alternate;
}
.bg-scrim {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 28% 45%, rgba(0, 0, 0, 0.14), rgba(0, 0, 0, 0.54) 78%);
}
.overlay[data-bg="coverBlur"] .bg-blob {
  display: none;
}
.overlay[data-bg="coverBlur"] .bg-cover {
  opacity: 0.62;
  filter: blur(56px) saturate(1.25) brightness(0.55);
}
.overlay[data-bg="solid"] .bg-cover,
.overlay[data-bg="solid"] .bg-blob {
  display: none;
}
.overlay[data-bg="solid"] .bg-layer {
  background: radial-gradient(circle at 18% 20%, rgba(var(--rnp-primary-container-rgb, 48, 36, 68), 0.72), transparent 55%),
              linear-gradient(155deg, rgba(var(--rnp-surface-rgb, 18, 19, 26), 1), #0b0c10);
}
@keyframes rnpDrift1 {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(14vw, 10vh) scale(1.16); }
}
@keyframes rnpDrift2 {
  0% { transform: translate(0, 0) scale(1.06); }
  100% { transform: translate(-12vw, -10vh) scale(0.92); }
}
@keyframes rnpDrift3 {
  0% { transform: translate(-6vw, 4vh) scale(0.95); }
  100% { transform: translate(8vw, -8vh) scale(1.18); }
}

/* Top bar */
.topbar {
  position: relative;
  z-index: 2;
  height: 58px;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.topbar-group {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pill-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  backdrop-filter: blur(12px);
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 140ms ease, border-color 140ms ease;
}
.pill-btn:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.28);
}

/* Main split stage */
.stage {
  position: relative;
  z-index: 2;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(320px, 42%) minmax(0, 58%);
  align-items: center;
  gap: 44px;
  padding: 10px 64px 48px;
}
@media (max-width: 900px) {
  .stage {
    grid-template-columns: 1fr;
    padding: 8px 28px 28px;
    gap: 20px;
  }
}

/* Left column */
.left {
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 440px;
  width: 100%;
  margin: 0 auto;
}
.cover-wrap {
  width: min(360px, 34vw, 46vh);
  height: min(360px, 34vw, 46vh);
  border-radius: 22px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.52), 0 0 80px rgba(var(--rnp-primary-rgb, 200, 120, 255), 0.2);
  transform: scale(0.92);
  transition: transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 380ms ease;
}
.overlay.is-playing .cover-wrap {
  transform: scale(1);
}
.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.track-meta {
  width: 100%;
  margin-top: 26px;
  text-align: center;
}
.track-title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.2px;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.track-sub {
  margin-top: 6px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.68);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Progress bar */
.progress-block {
  width: 100%;
  margin-top: 24px;
}
.seek-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0.9) var(--seek-pct, 0%),
    rgba(255, 255, 255, 0.2) var(--seek-pct, 0%)
  );
  outline: none;
  cursor: pointer;
}
.seek-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
  transition: transform 120ms ease;
}
.seek-slider:hover::-webkit-slider-thumb {
  transform: scale(1.22);
}
.time-row {
  margin-top: 8px;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.56);
}

/* Playback controls */
.controls {
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
}
.ctrl-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.92);
  cursor: pointer;
  transition: background 140ms ease, transform 120ms ease;
}
.ctrl-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  transform: scale(1.06);
}
.ctrl-btn.primary {
  width: 58px;
  height: 58px;
  background: rgba(255, 255, 255, 0.92);
  color: #15161c;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.36);
}
.ctrl-btn.primary:hover {
  background: #ffffff;
}

/* Right lyric stage */
.lyrics-wrap {
  height: 100%;
  max-height: calc(100vh - 120px);
  overflow-y: auto;
  padding: 28vh 14px 36vh 6px;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 16%, #000 84%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 16%, #000 84%, transparent 100%);
  scrollbar-width: none;
}
.lyrics-wrap::-webkit-scrollbar {
  display: none;
}
.lyric-empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: rgba(255, 255, 255, 0.46);
  padding: 20px 10px;
  transform: translateY(-10vh);
}
.lyric-line {
  padding: 13px 16px;
  border-radius: 16px;
  cursor: pointer;
  transform-origin: left center;
  opacity: 0.36;
  transition: opacity 280ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1), filter 280ms ease, background 160ms ease;
}
.overlay[data-align="center"] .lyric-line {
  text-align: center;
  transform-origin: center center;
}
.overlay[data-blur="on"] .lyric-line:not(.active):not(.near) {
  filter: blur(2px);
}
.overlay[data-blur="on"] .lyric-line.near {
  opacity: 0.56;
  filter: blur(0.6px);
}
.lyric-line:hover {
  opacity: 0.88 !important;
  filter: none !important;
  background: rgba(255, 255, 255, 0.06);
}
.lyric-line.active {
  opacity: 1;
  filter: none !important;
  transform: scale(1.03);
}
.lyric-orig {
  font-size: var(--rnp-lyric-size, 28px);
  font-weight: 700;
  line-height: 1.38;
  letter-spacing: -0.2px;
  color: rgba(255, 255, 255, 0.92);
}
.lyric-line.active .lyric-orig {
  color: #ffffff;
  text-shadow: 0 2px 24px rgba(var(--rnp-primary-rgb, 255, 255, 255), 0.24);
}
.lyric-word {
  color: rgba(255, 255, 255, 0.38);
  background-image: linear-gradient(
    to right,
    #ffffff var(--wp, 0%),
    rgba(255, 255, 255, 0.38) var(--wp, 0%)
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.lyric-line:not(.active) .lyric-word {
  background-image: none;
  -webkit-text-fill-color: currentColor;
  color: inherit;
}
.lyric-sub {
  margin-top: 6px;
  font-size: calc(var(--rnp-lyric-size, 28px) * 0.56);
  font-weight: 500;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.62);
}
`;
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const whole = Math.floor(seconds);
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  function formatArtists(artists) {
    if (!Array.isArray(artists)) return "";
    return artists.map(
      (a) => a && typeof a === "object" && typeof a.name === "string" ? a.name : ""
    ).filter(Boolean).join(" / ");
  }
  function highResCover(url) {
    const trimmed = url.trim();
    if (!trimmed) return "";
    if (/^https?:\/\/[^/]*music\.126\.net\//i.test(trimmed) && trimmed.indexOf("?") === -1) {
      return `${trimmed}?param=640y640`;
    }
    return trimmed;
  }
  var RefinedNowPlayingApp = class {
    ctx;
    cfg;
    isOpen = false;
    disposers = [];
    hostEl;
    shadow;
    triggerBtn;
    overlayEl;
    bgCoverEl;
    bgToggleBtn;
    coverImgEl;
    titleEl;
    subEl;
    playBtn;
    seekSlider;
    curTimeEl;
    durTimeEl;
    lyricsWrapEl;
    currentTrackId = "";
    currentLines = [];
    lineEls = [];
    activeLineIndex = -1;
    currentSeconds = 0;
    durationSeconds = 0;
    isDraggingSeek = false;
    userScrollUntil = 0;
    lastWordPaintAt = 0;
    constructor(ctx) {
      this.ctx = ctx;
      this.cfg = ctx.config.get();
      this.hostEl = document.createElement("div");
      this.hostEl.id = HOST_ID;
      this.shadow = this.hostEl.attachShadow({ mode: "open" });
      const styleEl = document.createElement("style");
      styleEl.textContent = RNP_CSS;
      this.triggerBtn = document.createElement("button");
      this.triggerBtn.className = "trigger";
      this.triggerBtn.type = "button";
      this.triggerBtn.title = "\u6253\u5F00\u6C89\u6D78\u64AD\u653E\u9875 (Alt+P)";
      this.triggerBtn.innerHTML = `${ICON_SPARK}<span>\u6C89\u6D78</span>`;
      this.triggerBtn.addEventListener("click", () => this.open());
      this.overlayEl = document.createElement("div");
      this.overlayEl.className = "overlay";
      const bgLayer = document.createElement("div");
      bgLayer.className = "bg-layer";
      this.bgCoverEl = document.createElement("img");
      this.bgCoverEl.className = "bg-cover";
      this.bgCoverEl.alt = "";
      const b1 = document.createElement("div");
      b1.className = "bg-blob b1";
      const b2 = document.createElement("div");
      b2.className = "bg-blob b2";
      const b3 = document.createElement("div");
      b3.className = "bg-blob b3";
      const scrim = document.createElement("div");
      scrim.className = "bg-scrim";
      bgLayer.append(this.bgCoverEl, b1, b2, b3, scrim);
      const topbar = document.createElement("div");
      topbar.className = "topbar";
      const leftTop = document.createElement("div");
      leftTop.className = "topbar-group";
      const closeBtn = document.createElement("button");
      closeBtn.className = "pill-btn";
      closeBtn.type = "button";
      closeBtn.innerHTML = `${ICON_DOWN}<span>\u6536\u8D77</span>`;
      closeBtn.addEventListener("click", () => this.close());
      leftTop.append(closeBtn);
      const rightTop = document.createElement("div");
      rightTop.className = "topbar-group";
      this.bgToggleBtn = document.createElement("button");
      this.bgToggleBtn.className = "pill-btn";
      this.bgToggleBtn.type = "button";
      this.bgToggleBtn.addEventListener("click", () => {
        const idx = BG_CYCLE.indexOf(this.cfg.backgroundStyle);
        const nextBg = BG_CYCLE[(idx + 1) % BG_CYCLE.length];
        void this.ctx.config.set({ backgroundStyle: nextBg });
      });
      rightTop.append(this.bgToggleBtn);
      topbar.append(leftTop, rightTop);
      const stage = document.createElement("div");
      stage.className = "stage";
      const leftCol = document.createElement("div");
      leftCol.className = "left";
      const coverWrap = document.createElement("div");
      coverWrap.className = "cover-wrap";
      this.coverImgEl = document.createElement("img");
      this.coverImgEl.className = "cover-img";
      this.coverImgEl.alt = "";
      coverWrap.append(this.coverImgEl);
      const trackMeta = document.createElement("div");
      trackMeta.className = "track-meta";
      this.titleEl = document.createElement("div");
      this.titleEl.className = "track-title";
      this.titleEl.textContent = "\u7B49\u5F85\u64AD\u653E";
      this.subEl = document.createElement("div");
      this.subEl.className = "track-sub";
      trackMeta.append(this.titleEl, this.subEl);
      const progressBlock = document.createElement("div");
      progressBlock.className = "progress-block";
      this.seekSlider = document.createElement("input");
      this.seekSlider.className = "seek-slider";
      this.seekSlider.type = "range";
      this.seekSlider.min = "0";
      this.seekSlider.max = "100";
      this.seekSlider.step = "0.1";
      this.seekSlider.value = "0";
      this.seekSlider.addEventListener("input", () => {
        this.isDraggingSeek = true;
        const val = Number(this.seekSlider.value);
        this.updateSeekVisual(val, this.durationSeconds);
      });
      this.seekSlider.addEventListener("change", () => {
        const target = Number(this.seekSlider.value);
        this.isDraggingSeek = false;
        this.seekTo(target);
      });
      const timeRow = document.createElement("div");
      timeRow.className = "time-row";
      this.curTimeEl = document.createElement("span");
      this.curTimeEl.textContent = "0:00";
      this.durTimeEl = document.createElement("span");
      this.durTimeEl.textContent = "0:00";
      timeRow.append(this.curTimeEl, this.durTimeEl);
      progressBlock.append(this.seekSlider, timeRow);
      const controls = document.createElement("div");
      controls.className = "controls";
      const prevBtn = document.createElement("button");
      prevBtn.className = "ctrl-btn";
      prevBtn.type = "button";
      prevBtn.title = "\u4E0A\u4E00\u66F2";
      prevBtn.innerHTML = ICON_PREV;
      prevBtn.addEventListener("click", () => {
        this.ctx.ncm.dispatch({ type: "fmPlaying/playPre" });
      });
      this.playBtn = document.createElement("button");
      this.playBtn.className = "ctrl-btn primary";
      this.playBtn.type = "button";
      this.playBtn.title = "\u64AD\u653E / \u6682\u505C";
      this.playBtn.innerHTML = ICON_PLAY;
      this.playBtn.addEventListener("click", () => {
        this.ctx.ncm.dispatch({
          type: "playing/switchResumeOrPause",
          payload: { triggerScene: "miniBar" }
        });
      });
      const nextBtn = document.createElement("button");
      nextBtn.className = "ctrl-btn";
      nextBtn.type = "button";
      nextBtn.title = "\u4E0B\u4E00\u66F2";
      nextBtn.innerHTML = ICON_NEXT;
      nextBtn.addEventListener("click", () => {
        this.ctx.ncm.dispatch({ type: "fmPlaying/playNext", payload: { isEnd: false } });
      });
      controls.append(prevBtn, this.playBtn, nextBtn);
      leftCol.append(coverWrap, trackMeta, progressBlock, controls);
      this.lyricsWrapEl = document.createElement("div");
      this.lyricsWrapEl.className = "lyrics-wrap";
      this.lyricsWrapEl.addEventListener(
        "wheel",
        () => {
          this.userScrollUntil = Date.now() + 3e3;
        },
        { passive: true }
      );
      stage.append(leftCol, this.lyricsWrapEl);
      this.overlayEl.append(bgLayer, topbar, stage);
      this.shadow.append(styleEl, this.triggerBtn, this.overlayEl);
      document.body.append(this.hostEl);
      this.applyConfigVisuals(this.cfg);
      this.applyPalette(this.ctx.theme.getPalette());
      this.bindEvents();
      window.__tasselRnp = {
        open: () => this.open(),
        close: () => this.close(),
        toggle: () => this.toggle(),
        isOpen: () => this.isOpen
      };
    }
    bindEvents() {
      const onKeyDown = (e) => {
        if (e.altKey && e.code === "KeyP") {
          e.preventDefault();
          this.toggle();
        } else if (e.key === "Escape" && this.isOpen) {
          this.close();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      this.disposers.push(() => window.removeEventListener("keydown", onKeyDown));
      this.disposers.push(
        this.ctx.theme.subscribe((palette) => this.applyPalette(palette))
      );
      void this.ctx.ncm.waitForReady(15e3).then((ready) => {
        if (!ready) return;
        this.syncTrackMeta();
        void this.ensureLyrics(this.currentTrackId);
        this.disposers.push(
          this.ctx.ncm.onPlayProgress((seconds) => {
            this.currentSeconds = seconds;
            if (!this.isDraggingSeek && this.isOpen) {
              this.updateSeekVisual(seconds, this.durationSeconds);
            }
            if (this.isOpen) {
              this.updateLyricHighlight(seconds * 1e3);
            }
          })
        );
        this.disposers.push(
          this.ctx.ncm.subscribe(
            (state) => {
              const p = state.playing;
              return String(p?.resourceTrackId ?? "");
            },
            (trackId) => {
              if (trackId === this.currentTrackId) return;
              this.currentLines = [];
              this.activeLineIndex = -1;
              this.currentSeconds = 0;
              this.syncTrackMeta();
              void this.ensureLyrics(trackId);
            }
          )
        );
        this.disposers.push(
          this.ctx.ncm.subscribe(
            (state) => {
              const p = state.playing;
              return p?.playingState;
            },
            () => this.syncPlayState()
          )
        );
        this.disposers.push(
          this.ctx.ncm.subscribe(
            (state) => state["async:lyric"],
            () => {
              this.refreshLyricsFromStore();
            }
          )
        );
      });
    }
    applyPalette(p) {
      this.hostEl.style.setProperty("--rnp-primary-rgb", p.primaryRgb);
      this.hostEl.style.setProperty("--rnp-secondary-rgb", p.secondaryRgb);
      this.hostEl.style.setProperty("--rnp-tertiary-rgb", p.tertiaryRgb);
      this.hostEl.style.setProperty("--rnp-surface-rgb", p.surfaceRgb);
      this.hostEl.style.setProperty("--rnp-primary-container-rgb", p.primaryContainerRgb);
    }
    applyConfigVisuals(cfg) {
      this.cfg = cfg;
      this.overlayEl.setAttribute("data-bg", cfg.backgroundStyle);
      this.overlayEl.setAttribute("data-align", cfg.lyricAlign);
      this.overlayEl.setAttribute("data-blur", cfg.lyricBlur ? "on" : "off");
      this.hostEl.style.setProperty("--rnp-lyric-size", `${cfg.lyricFontSize}px`);
      this.bgToggleBtn.textContent = `\u80CC\u666F\uFF1A${BG_LABEL[cfg.backgroundStyle]}`;
      this.triggerBtn.classList.toggle("hidden", !cfg.showFloatingTrigger);
      this.renderLyrics();
    }
    syncPlayState() {
      const isPlaying = this.ctx.ncm.getPlayingState() === "Playing";
      this.overlayEl.classList.toggle("is-playing", isPlaying);
      this.playBtn.innerHTML = isPlaying ? ICON_PAUSE : ICON_PLAY;
    }
    syncTrackMeta() {
      const playing = this.ctx.ncm.getPlayingSong();
      this.currentTrackId = String(playing?.resourceTrackId ?? "");
      const title = this.ctx.ncm.getResourceName() || "\u672A\u5728\u64AD\u653E";
      const artists = formatArtists(this.ctx.ncm.getResourceArtists());
      const albumObj = playing?.curTrack?.album;
      const albumName = typeof albumObj?.name === "string" ? albumObj.name : "";
      this.titleEl.textContent = title;
      this.subEl.textContent = [artists, albumName].filter(Boolean).join(" \xB7 ");
      const rawDur = playing?.resourceDuration;
      this.durationSeconds = typeof rawDur === "number" && rawDur > 0 ? rawDur : 0;
      this.seekSlider.max = String(this.durationSeconds > 0 ? this.durationSeconds : 100);
      this.updateSeekVisual(this.currentSeconds, this.durationSeconds);
      const rawCover = typeof playing?.resourceCoverUrl === "string" ? playing.resourceCoverUrl : "";
      const cover = highResCover(rawCover);
      if (cover) {
        if (this.coverImgEl.getAttribute("src") !== cover) {
          this.coverImgEl.setAttribute("src", cover);
        }
        if (this.bgCoverEl.getAttribute("src") !== cover) {
          this.bgCoverEl.setAttribute("src", cover);
        }
      }
      this.syncPlayState();
    }
    updateSeekVisual(seconds, duration) {
      const safeDur = duration > 0 ? duration : 100;
      const clamped = Math.max(0, Math.min(safeDur, seconds));
      const pct = clamped / safeDur * 100;
      this.seekSlider.value = String(clamped);
      this.seekSlider.style.setProperty("--seek-pct", `${pct.toFixed(2)}%`);
      this.curTimeEl.textContent = formatTime(clamped);
      this.durTimeEl.textContent = formatTime(duration);
    }
    seekTo(targetSeconds) {
      const clamped = Math.max(0, targetSeconds);
      this.currentSeconds = clamped;
      this.updateSeekVisual(clamped, this.durationSeconds);
      this.ctx.ncm.dispatch({
        type: "playing/setPlayingPosition",
        payload: { duration: clamped }
      });
      this.updateLyricHighlight(clamped * 1e3, true);
    }
    refreshLyricsFromStore() {
      const lines = this.ctx.lyrics.extractLyricsFromReduxState(this.ctx.ncm.getLyricState());
      if (lines.length > 0) {
        this.currentLines = lines;
        this.renderLyrics();
      }
    }
    async ensureLyrics(trackId) {
      this.refreshLyricsFromStore();
      if (this.currentLines.length > 0 || !trackId) {
        return;
      }
      const fetched = await this.ctx.lyrics.fetchLyricsById(trackId);
      if (trackId !== this.currentTrackId || fetched.length === 0) {
        return;
      }
      this.currentLines = fetched;
      this.renderLyrics();
    }
    renderLyrics() {
      this.lineEls = [];
      if (this.currentLines.length === 0) {
        const empty = document.createElement("div");
        empty.className = "lyric-empty";
        empty.textContent = "\u6682\u65E0\u6B4C\u8BCD";
        this.lyricsWrapEl.replaceChildren(empty);
        return;
      }
      const frag = document.createDocumentFragment();
      this.currentLines.forEach((line, idx) => {
        const el = document.createElement("div");
        el.className = "lyric-line";
        el.addEventListener("click", () => {
          this.userScrollUntil = 0;
          this.seekTo(line.time / 1e3);
        });
        const orig = document.createElement("div");
        orig.className = "lyric-orig";
        if (this.cfg.karaoke && line.words && line.words.length > 0) {
          line.words.forEach((w) => {
            const span = document.createElement("span");
            span.className = "lyric-word";
            span.textContent = w.word;
            orig.append(span);
          });
        } else {
          orig.textContent = line.original;
        }
        el.append(orig);
        const subParts = [];
        if (this.cfg.showTranslation && line.translated) {
          subParts.push(line.translated);
        }
        if (this.cfg.showRomaji && line.romaji) {
          subParts.push(line.romaji);
        }
        if (subParts.length > 0) {
          const sub = document.createElement("div");
          sub.className = "lyric-sub";
          sub.textContent = subParts.join(" \xB7 ");
          el.append(sub);
        }
        this.lineEls.push(el);
        frag.append(el);
      });
      this.lyricsWrapEl.replaceChildren(frag);
      this.activeLineIndex = -1;
      if (this.isOpen) {
        this.updateLyricHighlight(this.currentSeconds * 1e3, true);
      }
    }
    scrollActiveIntoCenter(el, instant = false) {
      const wrap = this.lyricsWrapEl;
      const targetTop = el.offsetTop - wrap.clientHeight * 0.42 + el.clientHeight * 0.5;
      wrap.scrollTo({
        top: Math.max(0, targetTop),
        behavior: instant ? "auto" : "smooth"
      });
    }
    updateLyricHighlight(timeMs, forceScroll = false) {
      if (this.lineEls.length === 0 || this.currentLines.length === 0) {
        return;
      }
      const progress = this.ctx.lyrics.evaluateLyricProgress(this.currentLines, timeMs);
      const nextIdx = progress.index;
      if (nextIdx !== this.activeLineIndex) {
        this.activeLineIndex = nextIdx;
        for (let i = 0; i < this.lineEls.length; i += 1) {
          const el = this.lineEls[i];
          const dist = nextIdx >= 0 ? Math.abs(i - nextIdx) : 99;
          el.classList.toggle("active", i === nextIdx);
          el.classList.toggle("near", dist === 1);
        }
        if (nextIdx >= 0 && (forceScroll || Date.now() >= this.userScrollUntil)) {
          this.scrollActiveIntoCenter(this.lineEls[nextIdx], forceScroll);
        }
      }
      if (this.cfg.karaoke && nextIdx >= 0) {
        const now = Date.now();
        if (!forceScroll && now - this.lastWordPaintAt < 50) {
          return;
        }
        this.lastWordPaintAt = now;
        const line = this.currentLines[nextIdx];
        const lineEl = this.lineEls[nextIdx];
        if (line.words && line.words.length > 0) {
          const spans = lineEl.querySelectorAll(".lyric-word");
          for (let i = 0; i < line.words.length && i < spans.length; i += 1) {
            const w = line.words[i];
            let pct = 0;
            if (timeMs >= w.time + w.duration) {
              pct = 100;
            } else if (timeMs > w.time && w.duration > 0) {
              pct = (timeMs - w.time) / w.duration * 100;
            }
            spans[i].style.setProperty("--wp", `${pct.toFixed(1)}%`);
          }
        }
      }
    }
    open() {
      this.isOpen = true;
      this.syncTrackMeta();
      void this.ensureLyrics(this.currentTrackId);
      this.overlayEl.classList.add("open");
      if (this.activeLineIndex >= 0 && this.lineEls[this.activeLineIndex]) {
        this.scrollActiveIntoCenter(this.lineEls[this.activeLineIndex], true);
      } else {
        this.updateLyricHighlight(this.currentSeconds * 1e3, true);
      }
    }
    close() {
      this.isOpen = false;
      this.overlayEl.classList.remove("open");
    }
    toggle() {
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    }
    dispose() {
      for (const d of this.disposers) {
        try {
          d();
        } catch {
        }
      }
      this.disposers = [];
      this.hostEl.remove();
      if (window.__tasselRnp) {
        delete window.__tasselRnp;
      }
    }
  };
  var app = null;
  var refinedNowPlayingModule = {
    id: "refined-now-playing",
    name: "\u6C89\u6D78\u64AD\u653E\u9875 (Refined Now Playing)",
    description: "\u96F6 MUI/Emotion \u8F7B\u91CF\u6C89\u6D78\u64AD\u653E\u9875\uFF1A\u6D41\u5149/\u6A21\u7CCA\u5C01\u9762\u80CC\u666F\u3001\u9010\u5B57\u6B4C\u8BCD\u3001\u70B9\u51FB\u8DF3\u53E5\uFF08Alt+P \u5207\u6362\uFF09\u3002",
    pages: ["main"],
    defaultConfig: {
      enabled: true,
      backgroundStyle: "fluid",
      showTranslation: true,
      showRomaji: false,
      karaoke: true,
      lyricBlur: true,
      lyricAlign: "left",
      lyricFontSize: 28,
      showFloatingTrigger: true
    },
    configSchema: [
      {
        key: "backgroundStyle",
        label: "\u80CC\u666F\u98CE\u683C",
        type: "select",
        options: [
          { label: "\u52A8\u6001\u6D41\u5149", value: "fluid" },
          { label: "\u6A21\u7CCA\u5C01\u9762", value: "coverBlur" },
          { label: "\u7EAF\u8272\u6E10\u53D8", value: "solid" }
        ]
      },
      { key: "showTranslation", label: "\u663E\u793A\u7FFB\u8BD1", type: "boolean" },
      { key: "showRomaji", label: "\u663E\u793A\u7F57\u9A6C\u97F3", type: "boolean" },
      { key: "karaoke", label: "\u9010\u5B57\u5361\u62C9 OK \u9AD8\u4EAE", type: "boolean" },
      { key: "lyricBlur", label: "\u975E\u5F53\u524D\u884C\u666F\u6DF1\u6A21\u7CCA", type: "boolean" },
      {
        key: "lyricAlign",
        label: "\u6B4C\u8BCD\u5BF9\u9F50",
        type: "select",
        options: [
          { label: "\u5DE6\u5BF9\u9F50", value: "left" },
          { label: "\u5C45\u4E2D", value: "center" }
        ]
      },
      { key: "lyricFontSize", label: "\u6B4C\u8BCD\u5B57\u53F7", type: "number", min: 20, max: 42, step: 1, unit: "px" },
      { key: "showFloatingTrigger", label: "\u663E\u793A\u53F3\u4E0B\u89D2\u300C\u6C89\u6D78\u300D\u6309\u94AE", type: "boolean" }
    ],
    activate(ctx) {
      app?.dispose();
      app = new RefinedNowPlayingApp(ctx);
      ctx.log.info("Refined Now Playing activated (Alt+P to toggle)");
    },
    onConfigChange(next) {
      app?.applyConfigVisuals(next);
    },
    deactivate() {
      app?.dispose();
      app = null;
    }
  };
  var index_default = refinedNowPlayingModule;
  return __toCommonJS(index_exports);
})();
return (__tasselModuleExport && __tasselModuleExport.default) ? __tasselModuleExport.default : __tasselModuleExport;
