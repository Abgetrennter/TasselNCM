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
  var DEFAULT_CONFIG = {
    enabled: true,
    backgroundStyle: "fluid",
    bgBrightness: 0.62,
    bgBlurPx: 64,
    fluidSpeed: "normal",
    layoutMode: "split",
    coverStyle: "card",
    coverSize: 350,
    coverRadius: 22,
    karaoke: true,
    showTranslation: true,
    showRomaji: false,
    lyricBlur: true,
    lyricBlurPx: 2,
    lyricAlign: "left",
    lyricFontSize: 28,
    lyricLineGap: 13,
    lyricFontWeight: 700,
    lyricOffsetMs: 0,
    hijackCoverClick: true,
    openOnStartup: false,
    autoHideControls: false,
    showFloatingTrigger: true
  };
  var HOST_ID = "tassel-rnp-host";
  var BG_CYCLE = [
    "fluid",
    "coverBlur",
    "solid",
    "wallpaper"
  ];
  var BG_LABEL = {
    fluid: "\u6D41\u5149",
    coverBlur: "\u6A21\u7CCA\u5C01\u9762",
    solid: "\u7EAF\u8272",
    wallpaper: "\u58C1\u7EB8"
  };
  var FLUID_DURATION = {
    slow: "34s",
    normal: "22s",
    fast: "12s"
  };
  var ICON_PREV = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>`;
  var ICON_NEXT = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`;
  var ICON_PLAY = `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
  var ICON_PAUSE = `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
  var ICON_DOWN = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>`;
  var ICON_SPARK = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm1 13.93V17a1 1 0 0 1-2 0v-.07A5 5 0 0 1 7.07 13H7a1 1 0 0 1 0-2h.07A5 5 0 0 1 11 7.07V7a1 1 0 0 1 2 0v.07A5 5 0 0 1 16.93 11H17a1 1 0 0 1 0 2h-.07A5 5 0 0 1 13 16.93z"/></svg>`;
  var ICON_GEAR = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.1 7.1 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.49-.42h-3.84a.5.5 0 0 0-.49.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.5.4 1.05.71 1.63.94l.36 2.54c.04.24.25.42.49.42h3.84c.24 0 .45-.18.49-.42l.36-2.54c.58-.23 1.13-.54 1.63-.94l2.39.96c.22.08.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1 1 15.5 12 3.5 3.5 0 0 1 12 15.5z"/></svg>`;
  var ICON_FULLSCREEN = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>`;
  var ICON_EXIT_FULLSCREEN = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>`;
  var ICON_CLOSE = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18.3 5.71 12 12l6.3 6.29-1.41 1.42L10.59 13.4 4.29 19.71 2.88 18.3 9.17 12 2.88 5.71 4.29 4.29l6.3 6.3 6.29-6.3z"/></svg>`;
  function normalizeConfig(raw) {
    const num = (v, def, min, max) => typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
    const weight = raw.lyricFontWeight === 500 || raw.lyricFontWeight === 600 || raw.lyricFontWeight === 700 ? raw.lyricFontWeight : DEFAULT_CONFIG.lyricFontWeight;
    return {
      enabled: raw.enabled !== false,
      backgroundStyle: BG_CYCLE.includes(raw.backgroundStyle) ? raw.backgroundStyle : DEFAULT_CONFIG.backgroundStyle,
      bgBrightness: num(raw.bgBrightness, DEFAULT_CONFIG.bgBrightness, 0.2, 1.3),
      bgBlurPx: num(raw.bgBlurPx, DEFAULT_CONFIG.bgBlurPx, 0, 100),
      fluidSpeed: raw.fluidSpeed === "slow" || raw.fluidSpeed === "normal" || raw.fluidSpeed === "fast" ? raw.fluidSpeed : DEFAULT_CONFIG.fluidSpeed,
      layoutMode: raw.layoutMode === "split" || raw.layoutMode === "lyricOnly" ? raw.layoutMode : DEFAULT_CONFIG.layoutMode,
      coverStyle: raw.coverStyle === "card" || raw.coverStyle === "vinyl" ? raw.coverStyle : DEFAULT_CONFIG.coverStyle,
      coverSize: num(raw.coverSize, DEFAULT_CONFIG.coverSize, 240, 440),
      coverRadius: num(raw.coverRadius, DEFAULT_CONFIG.coverRadius, 0, 36),
      karaoke: raw.karaoke !== false,
      showTranslation: raw.showTranslation !== false,
      showRomaji: raw.showRomaji === true,
      lyricBlur: raw.lyricBlur !== false,
      lyricBlurPx: num(raw.lyricBlurPx, DEFAULT_CONFIG.lyricBlurPx, 0, 5),
      lyricAlign: raw.lyricAlign === "center" ? "center" : "left",
      lyricFontSize: num(raw.lyricFontSize, DEFAULT_CONFIG.lyricFontSize, 20, 44),
      lyricLineGap: num(raw.lyricLineGap, DEFAULT_CONFIG.lyricLineGap, 6, 26),
      lyricFontWeight: weight,
      lyricOffsetMs: num(raw.lyricOffsetMs, DEFAULT_CONFIG.lyricOffsetMs, -2e3, 2e3),
      hijackCoverClick: raw.hijackCoverClick !== false,
      openOnStartup: raw.openOnStartup === true,
      autoHideControls: raw.autoHideControls === true,
      showFloatingTrigger: raw.showFloatingTrigger !== false
    };
  }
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
.bg-cover,
.bg-wallpaper {
  position: absolute;
  inset: -10%;
  width: 120%;
  height: 120%;
  object-fit: cover;
  filter: blur(var(--rnp-bg-blur, 64px)) saturate(1.32) brightness(var(--rnp-bg-brightness, 0.62));
  transition: opacity 380ms ease, filter 220ms ease;
}
.bg-cover {
  opacity: 0.44;
}
.bg-wallpaper {
  display: none;
  opacity: 0.95;
  inset: -4%;
  width: 108%;
  height: 108%;
}
.bg-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.56;
  will-change: transform;
  mix-blend-mode: screen;
}
.bg-blob.b1 {
  width: 58vw;
  height: 58vw;
  left: -14vw;
  top: -16vw;
  background: radial-gradient(circle, rgba(var(--rnp-primary-rgb, 180, 120, 255), 0.78) 0%, transparent 70%);
  animation: rnpDrift1 var(--rnp-fluid-dur, 22s) ease-in-out infinite alternate;
}
.bg-blob.b2 {
  width: 52vw;
  height: 52vw;
  right: -12vw;
  bottom: -18vw;
  background: radial-gradient(circle, rgba(var(--rnp-tertiary-rgb, 96, 180, 255), 0.65) 0%, transparent 70%);
  animation: rnpDrift2 calc(var(--rnp-fluid-dur, 22s) * 1.18) ease-in-out infinite alternate;
}
.bg-blob.b3 {
  width: 46vw;
  height: 46vw;
  left: 28vw;
  top: 22vh;
  background: radial-gradient(circle, rgba(var(--rnp-secondary-rgb, 255, 130, 160), 0.48) 0%, transparent 70%);
  animation: rnpDrift3 calc(var(--rnp-fluid-dur, 22s) * 0.86) ease-in-out infinite alternate;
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
  opacity: 0.72;
}
.overlay[data-bg="wallpaper"] .bg-blob {
  display: none;
}
.overlay[data-bg="wallpaper"].has-wallpaper .bg-cover {
  display: none;
}
.overlay[data-bg="wallpaper"].has-wallpaper .bg-wallpaper {
  display: block;
}
.overlay[data-bg="wallpaper"]:not(.has-wallpaper) .bg-cover {
  opacity: 0.7;
}
.overlay[data-bg="solid"] .bg-cover,
.overlay[data-bg="solid"] .bg-wallpaper,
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
@keyframes rnpSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Top bar */
.topbar {
  position: relative;
  z-index: 3;
  height: 58px;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  transition: opacity 260ms ease;
}
.overlay.idle-hide .topbar,
.overlay.idle-hide[data-layout="lyricOnly"] .compact-bar,
.overlay.idle-hide .controls,
.overlay.idle-hide .progress-block {
  opacity: 0;
  pointer-events: none;
}
.topbar-group {
  display: flex;
  align-items: center;
  gap: 8px;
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
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
}
.pill-btn:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.28);
}
.pill-btn.active {
  background: rgba(var(--rnp-primary-rgb, 255, 183, 133), 0.24);
  border-color: rgba(var(--rnp-primary-rgb, 255, 183, 133), 0.62);
  color: #ffffff;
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
  padding: 10px 64px 44px;
  transition: padding 220ms ease;
}
.overlay[data-layout="lyricOnly"] .stage {
  grid-template-columns: 1fr;
  padding: 6px 8vw 96px;
}
.overlay[data-layout="lyricOnly"] .left {
  display: none;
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
  max-width: 460px;
  width: 100%;
  margin: 0 auto;
}
.cover-wrap {
  position: relative;
  width: min(var(--rnp-cover-size, 350px), 34vw, 46vh);
  height: min(var(--rnp-cover-size, 350px), 34vw, 46vh);
  border-radius: var(--rnp-cover-radius, 22px);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.52), 0 0 80px rgba(var(--rnp-primary-rgb, 200, 120, 255), 0.2);
  transform: scale(0.92);
  transition: transform 380ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 240ms ease, box-shadow 380ms ease;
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
.overlay[data-cover="vinyl"] .cover-wrap {
  border-radius: 50%;
  padding: 19%;
  background:
    radial-gradient(circle, transparent 42%, rgba(255, 255, 255, 0.06) 43%, transparent 44%, transparent 56%, rgba(255, 255, 255, 0.05) 57%, transparent 58%, transparent 72%, rgba(255, 255, 255, 0.05) 73%, transparent 74%),
    radial-gradient(circle, #18181c 0%, #0d0d10 62%, #1d1d22 65%, #0c0c0f 100%);
  border: 3px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.62), 0 0 70px rgba(var(--rnp-primary-rgb, 200, 120, 255), 0.18);
  animation: rnpSpin 24s linear infinite;
  animation-play-state: paused;
}
.overlay[data-cover="vinyl"].is-playing .cover-wrap {
  animation-play-state: running;
}
.overlay[data-cover="vinyl"] .cover-img {
  border-radius: 50%;
  box-shadow: 0 0 0 5px rgba(255, 255, 255, 0.08), 0 6px 18px rgba(0, 0, 0, 0.5);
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
.meta-link {
  appearance: none;
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  font: inherit;
  color: rgba(255, 255, 255, 0.72);
  cursor: pointer;
  transition: color 140ms ease;
}
.meta-link:hover {
  color: #ffffff;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.meta-sep {
  color: rgba(255, 255, 255, 0.45);
}

/* Progress bar */
.progress-block {
  width: 100%;
  margin-top: 24px;
  transition: opacity 260ms ease;
}
.seek-slider,
.cfg-slider {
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
.cfg-slider {
  height: 4px;
  background: linear-gradient(
    to right,
    rgba(var(--rnp-primary-rgb, 255, 183, 133), 0.95) var(--seek-pct, 0%),
    rgba(255, 255, 255, 0.16) var(--seek-pct, 0%)
  );
}
.seek-slider::-webkit-slider-thumb,
.cfg-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
  transition: transform 120ms ease;
}
.seek-slider:hover::-webkit-slider-thumb,
.cfg-slider:hover::-webkit-slider-thumb {
  transform: scale(1.18);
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
  transition: opacity 260ms ease;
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

/* Compact bar for lyricOnly mode */
.compact-bar {
  display: none;
  position: absolute;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 3;
  align-items: center;
  gap: 14px;
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(16, 17, 24, 0.62);
  backdrop-filter: blur(18px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
  transition: opacity 260ms ease;
}
.overlay[data-layout="lyricOnly"] .compact-bar {
  display: flex;
}
.compact-thumb {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}
.compact-meta {
  max-width: 240px;
  min-width: 120px;
}
.compact-title {
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.compact-sub {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.62);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.compact-bar .ctrl-btn {
  width: 34px;
  height: 34px;
}
.compact-bar .ctrl-btn.primary {
  width: 40px;
  height: 40px;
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
  padding: var(--rnp-lyric-gap, 13px) 16px;
  border-radius: 16px;
  cursor: pointer;
  transform-origin: left center;
  opacity: 0.36;
  transition: opacity 280ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1), filter 280ms ease, background 160ms ease, padding 160ms ease;
}
.overlay[data-align="center"] .lyric-line {
  text-align: center;
  transform-origin: center center;
}
.overlay[data-blur="on"] .lyric-line:not(.active):not(.near) {
  filter: blur(var(--rnp-lyric-blur, 2px));
}
.overlay[data-blur="on"] .lyric-line.near {
  opacity: 0.56;
  filter: blur(calc(var(--rnp-lyric-blur, 2px) * 0.32));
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
  font-weight: var(--rnp-lyric-weight, 700);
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

/* RNP Dedicated Right Settings Drawer (no full-screen blur scrim) */
.settings-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 360px;
  max-width: 88vw;
  z-index: 5;
  display: flex;
  flex-direction: column;
  background: rgba(16, 17, 24, 0.84);
  backdrop-filter: blur(22px);
  border-left: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: -18px 0 48px rgba(0, 0, 0, 0.45);
  transform: translateX(100%);
  pointer-events: none;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.overlay.settings-open .settings-drawer {
  transform: translateX(0);
  pointer-events: auto;
}
.sd-head {
  height: 58px;
  padding: 0 18px 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}
.sd-title {
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
}
.sd-close {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
}
.sd-close:hover {
  background: rgba(255, 255, 255, 0.16);
}
.sd-body {
  flex: 1;
  overflow-y: auto;
  padding: 14px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.sd-body::-webkit-scrollbar {
  width: 5px;
}
.sd-body::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.18);
  border-radius: 999px;
}
.sd-section {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 13px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.sd-section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: rgba(var(--rnp-primary-rgb, 255, 183, 133), 0.92);
}
.sd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.88);
}
.sd-slider-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sd-slider-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.84);
}
.sd-val {
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.56);
}
.seg-group {
  display: flex;
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.seg-btn {
  flex: 1;
  appearance: none;
  border: none;
  border-radius: 7px;
  padding: 6px 6px;
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.72);
  background: transparent;
  cursor: pointer;
  white-space: nowrap;
  transition: background 140ms ease, color 140ms ease;
}
.seg-btn:hover {
  color: #ffffff;
}
.seg-btn.active {
  background: rgba(var(--rnp-primary-rgb, 255, 183, 133), 0.26);
  color: #ffffff;
}
.toggle {
  position: relative;
  width: 38px;
  height: 21px;
  flex-shrink: 0;
  cursor: pointer;
}
.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}
.toggle-track {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  transition: background 150ms ease;
}
.toggle-track::before {
  content: "";
  position: absolute;
  left: 3px;
  top: 3px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 150ms ease;
}
.toggle input:checked + .toggle-track {
  background: rgba(var(--rnp-primary-rgb, 255, 183, 133), 0.85);
}
.toggle input:checked + .toggle-track::before {
  transform: translateX(17px);
}
.sd-foot {
  padding: 12px 18px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}
.reset-btn {
  width: 100%;
  appearance: none;
  height: 34px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.86);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.reset-btn:hover {
  background: rgba(255, 255, 255, 0.14);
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
    isSettingsOpen = false;
    disposers = [];
    hostEl;
    shadow;
    triggerBtn;
    overlayEl;
    bgLayerEl;
    bgCoverEl;
    bgWallpaperEl = null;
    bgToggleBtn;
    fsBtn;
    settingsBtn;
    drawerBodyEl;
    coverImgEl;
    compactThumbEl;
    compactTitleEl;
    compactSubEl;
    titleEl;
    subEl;
    playBtn;
    compactPlayBtn;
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
    idleTimer = null;
    saveTimer = null;
    pendingPatch = {};
    constructor(ctx) {
      this.ctx = ctx;
      this.cfg = normalizeConfig(ctx.config.get());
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
      this.bgLayerEl = document.createElement("div");
      this.bgLayerEl.className = "bg-layer";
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
      this.bgLayerEl.append(this.bgCoverEl, b1, b2, b3, scrim);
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
        this.patchConfig({ backgroundStyle: nextBg }, true);
      });
      this.fsBtn = document.createElement("button");
      this.fsBtn.className = "pill-btn";
      this.fsBtn.type = "button";
      this.fsBtn.addEventListener("click", () => this.toggleFullscreen());
      this.settingsBtn = document.createElement("button");
      this.settingsBtn.className = "pill-btn";
      this.settingsBtn.type = "button";
      this.settingsBtn.innerHTML = `${ICON_GEAR}<span>\u8BBE\u7F6E</span>`;
      this.settingsBtn.addEventListener("click", () => this.toggleSettings());
      rightTop.append(this.bgToggleBtn, this.fsBtn, this.settingsBtn);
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
      const prevBtn = this.makeCtrlBtn(ICON_PREV, "\u4E0A\u4E00\u66F2", false, () => {
        this.ctx.ncm.dispatch({ type: "fmPlaying/playPre" });
      });
      this.playBtn = this.makeCtrlBtn(ICON_PLAY, "\u64AD\u653E / \u6682\u505C", true, () => {
        this.togglePlayback();
      });
      const nextBtn = this.makeCtrlBtn(ICON_NEXT, "\u4E0B\u4E00\u66F2", false, () => {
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
      const compactBar = document.createElement("div");
      compactBar.className = "compact-bar";
      this.compactThumbEl = document.createElement("img");
      this.compactThumbEl.className = "compact-thumb";
      this.compactThumbEl.alt = "";
      const compactMeta = document.createElement("div");
      compactMeta.className = "compact-meta";
      this.compactTitleEl = document.createElement("div");
      this.compactTitleEl.className = "compact-title";
      this.compactSubEl = document.createElement("div");
      this.compactSubEl.className = "compact-sub";
      compactMeta.append(this.compactTitleEl, this.compactSubEl);
      const cPrev = this.makeCtrlBtn(ICON_PREV, "\u4E0A\u4E00\u66F2", false, () => {
        this.ctx.ncm.dispatch({ type: "fmPlaying/playPre" });
      });
      this.compactPlayBtn = this.makeCtrlBtn(ICON_PLAY, "\u64AD\u653E / \u6682\u505C", true, () => {
        this.togglePlayback();
      });
      const cNext = this.makeCtrlBtn(ICON_NEXT, "\u4E0B\u4E00\u66F2", false, () => {
        this.ctx.ncm.dispatch({ type: "fmPlaying/playNext", payload: { isEnd: false } });
      });
      compactBar.append(this.compactThumbEl, compactMeta, cPrev, this.compactPlayBtn, cNext);
      const drawer = document.createElement("aside");
      drawer.className = "settings-drawer";
      const sdHead = document.createElement("div");
      sdHead.className = "sd-head";
      const sdTitle = document.createElement("div");
      sdTitle.className = "sd-title";
      sdTitle.textContent = "\u64AD\u653E\u9875\u8BBE\u7F6E";
      const sdClose = document.createElement("button");
      sdClose.className = "sd-close";
      sdClose.type = "button";
      sdClose.innerHTML = ICON_CLOSE;
      sdClose.addEventListener("click", () => this.closeSettings());
      sdHead.append(sdTitle, sdClose);
      this.drawerBodyEl = document.createElement("div");
      this.drawerBodyEl.className = "sd-body";
      const sdFoot = document.createElement("div");
      sdFoot.className = "sd-foot";
      const resetBtn = document.createElement("button");
      resetBtn.className = "reset-btn";
      resetBtn.type = "button";
      resetBtn.textContent = "\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E";
      resetBtn.addEventListener("click", () => {
        this.patchConfig({ ...DEFAULT_CONFIG }, true);
        this.renderSettingsDrawer();
      });
      sdFoot.append(resetBtn);
      drawer.append(sdHead, this.drawerBodyEl, sdFoot);
      this.overlayEl.append(this.bgLayerEl, topbar, stage, compactBar, drawer);
      this.shadow.append(styleEl, this.triggerBtn, this.overlayEl);
      document.body.append(this.hostEl);
      this.syncFullscreenBtn();
      this.applyConfigVisuals(this.cfg);
      this.applyPalette(this.ctx.theme.getPalette());
      this.renderSettingsDrawer();
      this.bindEvents();
      window.__tasselRnp = {
        open: () => this.open(),
        close: () => this.close(),
        toggle: () => this.toggle(),
        isOpen: () => this.isOpen,
        openSettings: () => this.openSettings(),
        closeSettings: () => this.closeSettings(),
        toggleSettings: () => this.toggleSettings()
      };
    }
    makeCtrlBtn(iconHtml, title, primary, onClick) {
      const btn = document.createElement("button");
      btn.className = primary ? "ctrl-btn primary" : "ctrl-btn";
      btn.type = "button";
      btn.title = title;
      btn.innerHTML = iconHtml;
      btn.addEventListener("click", onClick);
      return btn;
    }
    togglePlayback() {
      this.ctx.ncm.dispatch({
        type: "playing/switchResumeOrPause",
        payload: { triggerScene: "miniBar" }
      });
    }
    toggleFullscreen() {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      } else {
        void document.documentElement.requestFullscreen?.();
      }
    }
    syncFullscreenBtn() {
      const isFs = Boolean(document.fullscreenElement);
      this.fsBtn.innerHTML = isFs ? `${ICON_EXIT_FULLSCREEN}<span>\u9000\u51FA\u5168\u5C4F</span>` : `${ICON_FULLSCREEN}<span>\u5168\u5C4F</span>`;
    }
    patchConfig(patch, immediate = false) {
      this.cfg = normalizeConfig({ ...this.cfg, ...patch });
      this.applyConfigVisuals(this.cfg);
      this.pendingPatch = { ...this.pendingPatch, ...patch };
      if (this.saveTimer) {
        clearTimeout(this.saveTimer);
        this.saveTimer = null;
      }
      if (immediate) {
        const toSave = this.pendingPatch;
        this.pendingPatch = {};
        void this.ctx.config.set(toSave);
      } else {
        this.saveTimer = setTimeout(() => {
          const toSave = this.pendingPatch;
          this.pendingPatch = {};
          this.saveTimer = null;
          void this.ctx.config.set(toSave);
        }, 180);
      }
    }
    resetIdleTimer() {
      this.overlayEl.classList.remove("idle-hide");
      if (this.idleTimer) {
        clearTimeout(this.idleTimer);
        this.idleTimer = null;
      }
      if (!this.isOpen || !this.cfg.autoHideControls || this.isSettingsOpen) {
        return;
      }
      this.idleTimer = setTimeout(() => {
        if (this.isOpen && this.cfg.autoHideControls && !this.isSettingsOpen) {
          this.overlayEl.classList.add("idle-hide");
        }
      }, 4e3);
    }
    isMiniBarCoverTarget(target) {
      if (!this.cfg.hijackCoverClick || this.isOpen || !(target instanceof Element)) {
        return false;
      }
      if (target.closest("a, button, input")) {
        return false;
      }
      const bar = target.closest("#page_pc_mini_bar");
      if (!bar) {
        return false;
      }
      const directCover = target.closest("#page_pc_mini_bar .side .left > :first-child");
      if (directCover) {
        return true;
      }
      const imgContainer = target.closest("div, span");
      if (imgContainer && bar.contains(imgContainer) && imgContainer.querySelector("img") && imgContainer.getBoundingClientRect().left < 120) {
        return true;
      }
      return false;
    }
    bindEvents() {
      const onKeyDown = (e) => {
        if (e.altKey && e.code === "KeyP") {
          e.preventDefault();
          this.toggle();
        } else if (e.key === "Escape" && this.isOpen) {
          e.stopPropagation();
          if (this.isSettingsOpen) {
            this.closeSettings();
          } else {
            this.close();
          }
        }
      };
      window.addEventListener("keydown", onKeyDown);
      this.disposers.push(() => window.removeEventListener("keydown", onKeyDown));
      const onCoverMouseUp = (e) => {
        if (!e.shiftKey && e.button === 0 && this.isMiniBarCoverTarget(e.target)) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
      };
      const onCoverClick = (e) => {
        if (!e.shiftKey && e.button === 0 && this.isMiniBarCoverTarget(e.target)) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          this.open();
        }
      };
      document.addEventListener("mouseup", onCoverMouseUp, true);
      document.addEventListener("click", onCoverClick, true);
      this.disposers.push(() => {
        document.removeEventListener("mouseup", onCoverMouseUp, true);
        document.removeEventListener("click", onCoverClick, true);
      });
      const onFullscreen = () => this.syncFullscreenBtn();
      document.addEventListener("fullscreenchange", onFullscreen);
      this.disposers.push(() => document.removeEventListener("fullscreenchange", onFullscreen));
      const onMove = () => this.resetIdleTimer();
      this.overlayEl.addEventListener("mousemove", onMove);
      this.disposers.push(() => this.overlayEl.removeEventListener("mousemove", onMove));
      this.disposers.push(
        this.ctx.theme.subscribe((palette) => this.applyPalette(palette))
      );
      void this.ctx.ncm.waitForReady(15e3).then((ready) => {
        if (!ready) return;
        this.syncTrackMeta();
        void this.ensureLyrics(this.currentTrackId);
        if (this.cfg.openOnStartup && !window.__tasselRnpAutoOpened) {
          window.__tasselRnpAutoOpened = true;
          this.open();
        }
        this.disposers.push(
          this.ctx.ncm.onPlayProgress((seconds) => {
            this.currentSeconds = seconds;
            if (!this.isDraggingSeek && this.isOpen) {
              this.updateSeekVisual(seconds, this.durationSeconds);
            }
            if (this.isOpen) {
              this.updateLyricHighlight(seconds * 1e3 + this.cfg.lyricOffsetMs);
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
    syncWallpaperSource() {
      const srcEl = document.querySelector(
        "#tassel-bg-layer > img, #tassel-bg-layer > video"
      );
      const src = srcEl?.getAttribute("src") ?? "";
      if (!srcEl || !src) {
        this.overlayEl.classList.remove("has-wallpaper");
        if (this.bgWallpaperEl) {
          this.bgWallpaperEl.remove();
          this.bgWallpaperEl = null;
        }
        return;
      }
      const wantTag = srcEl.tagName;
      if (!this.bgWallpaperEl || this.bgWallpaperEl.tagName !== wantTag) {
        if (this.bgWallpaperEl) {
          this.bgWallpaperEl.remove();
        }
        if (wantTag === "VIDEO") {
          const video = document.createElement("video");
          video.autoplay = true;
          video.loop = true;
          video.muted = true;
          video.playsInline = true;
          this.bgWallpaperEl = video;
        } else {
          const img = document.createElement("img");
          img.alt = "";
          this.bgWallpaperEl = img;
        }
        this.bgWallpaperEl.className = "bg-wallpaper";
        this.bgCoverEl.after(this.bgWallpaperEl);
      }
      if (this.bgWallpaperEl.getAttribute("src") !== src) {
        this.bgWallpaperEl.setAttribute("src", src);
      }
      this.overlayEl.classList.add("has-wallpaper");
    }
    applyConfigVisuals(rawCfg) {
      const prevNeedRerender = this.cfg.karaoke !== rawCfg.karaoke || this.cfg.showTranslation !== rawCfg.showTranslation || this.cfg.showRomaji !== rawCfg.showRomaji;
      this.cfg = normalizeConfig(rawCfg);
      this.overlayEl.setAttribute("data-bg", this.cfg.backgroundStyle);
      this.overlayEl.setAttribute("data-layout", this.cfg.layoutMode);
      this.overlayEl.setAttribute("data-cover", this.cfg.coverStyle);
      this.overlayEl.setAttribute("data-align", this.cfg.lyricAlign);
      this.overlayEl.setAttribute("data-blur", this.cfg.lyricBlur ? "on" : "off");
      this.hostEl.style.setProperty("--rnp-bg-brightness", String(this.cfg.bgBrightness));
      this.hostEl.style.setProperty("--rnp-bg-blur", `${this.cfg.bgBlurPx}px`);
      this.hostEl.style.setProperty("--rnp-fluid-dur", FLUID_DURATION[this.cfg.fluidSpeed]);
      this.hostEl.style.setProperty("--rnp-cover-size", `${this.cfg.coverSize}px`);
      this.hostEl.style.setProperty("--rnp-cover-radius", `${this.cfg.coverRadius}px`);
      this.hostEl.style.setProperty("--rnp-lyric-size", `${this.cfg.lyricFontSize}px`);
      this.hostEl.style.setProperty("--rnp-lyric-gap", `${this.cfg.lyricLineGap}px`);
      this.hostEl.style.setProperty("--rnp-lyric-weight", String(this.cfg.lyricFontWeight));
      this.hostEl.style.setProperty("--rnp-lyric-blur", `${this.cfg.lyricBlurPx}px`);
      this.bgToggleBtn.textContent = `\u80CC\u666F\uFF1A${BG_LABEL[this.cfg.backgroundStyle]}`;
      this.triggerBtn.classList.toggle("hidden", !this.cfg.showFloatingTrigger);
      if (this.cfg.backgroundStyle === "wallpaper") {
        this.syncWallpaperSource();
      } else {
        this.overlayEl.classList.remove("has-wallpaper");
      }
      this.resetIdleTimer();
      if (prevNeedRerender || this.lineEls.length === 0) {
        this.renderLyrics();
      } else if (this.isOpen) {
        this.updateLyricHighlight(this.currentSeconds * 1e3 + this.cfg.lyricOffsetMs, true);
      }
    }
    renderSettingsDrawer() {
      const body = this.drawerBodyEl;
      body.replaceChildren();
      const makeSection = (title) => {
        const sec = document.createElement("div");
        sec.className = "sd-section";
        const h = document.createElement("div");
        h.className = "sd-section-title";
        h.textContent = title;
        sec.append(h);
        return sec;
      };
      const makeSegmented = (options, current, onSelect) => {
        const group = document.createElement("div");
        group.className = "seg-group";
        const buttons = [];
        options.forEach((opt) => {
          const btn = document.createElement("button");
          btn.className = opt.value === current ? "seg-btn active" : "seg-btn";
          btn.type = "button";
          btn.textContent = opt.label;
          btn.addEventListener("click", () => {
            buttons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            onSelect(opt.value);
          });
          buttons.push(btn);
          group.append(btn);
        });
        return group;
      };
      const makeToggle = (label, checked, onChange) => {
        const row = document.createElement("div");
        row.className = "sd-row";
        const span = document.createElement("span");
        span.textContent = label;
        const lbl = document.createElement("label");
        lbl.className = "toggle";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = checked;
        input.addEventListener("change", () => onChange(input.checked));
        const track = document.createElement("span");
        track.className = "toggle-track";
        lbl.append(input, track);
        row.append(span, lbl);
        return row;
      };
      const makeSlider = (label, value, min, max, step, formatVal, onInput) => {
        const wrap = document.createElement("div");
        wrap.className = "sd-slider-row";
        const meta = document.createElement("div");
        meta.className = "sd-slider-meta";
        const lEl = document.createElement("span");
        lEl.textContent = label;
        const vEl = document.createElement("span");
        vEl.className = "sd-val";
        vEl.textContent = formatVal(value);
        meta.append(lEl, vEl);
        const slider = document.createElement("input");
        slider.className = "cfg-slider";
        slider.type = "range";
        slider.min = String(min);
        slider.max = String(max);
        slider.step = String(step);
        slider.value = String(value);
        const syncPct = (v) => {
          const pct = (v - min) / (max - min) * 100;
          slider.style.setProperty("--seek-pct", `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`);
        };
        syncPct(value);
        slider.addEventListener("input", () => {
          const v = Number(slider.value);
          vEl.textContent = formatVal(v);
          syncPct(v);
          onInput(v);
        });
        wrap.append(meta, slider);
        return wrap;
      };
      const sBg = makeSection("\u80CC\u666F");
      sBg.append(
        makeSegmented(
          [
            { label: "\u6D41\u5149", value: "fluid" },
            { label: "\u6A21\u7CCA\u5C01\u9762", value: "coverBlur" },
            { label: "\u7EAF\u8272", value: "solid" },
            { label: "\u58C1\u7EB8", value: "wallpaper" }
          ],
          this.cfg.backgroundStyle,
          (v) => this.patchConfig({ backgroundStyle: v }, true)
        ),
        makeSlider(
          "\u80CC\u666F\u4EAE\u5EA6",
          this.cfg.bgBrightness,
          0.2,
          1.3,
          0.05,
          (v) => v.toFixed(2),
          (v) => this.patchConfig({ bgBrightness: v })
        ),
        makeSlider(
          "\u80CC\u666F\u6A21\u7CCA",
          this.cfg.bgBlurPx,
          0,
          100,
          2,
          (v) => `${Math.round(v)}px`,
          (v) => this.patchConfig({ bgBlurPx: v })
        )
      );
      const speedRow = document.createElement("div");
      speedRow.className = "sd-row";
      const speedLbl = document.createElement("span");
      speedLbl.textContent = "\u6D41\u5149\u901F\u5EA6";
      speedRow.append(
        speedLbl,
        makeSegmented(
          [
            { label: "\u6162", value: "slow" },
            { label: "\u4E2D", value: "normal" },
            { label: "\u5FEB", value: "fast" }
          ],
          this.cfg.fluidSpeed,
          (v) => this.patchConfig({ fluidSpeed: v }, true)
        )
      );
      sBg.append(speedRow);
      const sLayout = makeSection("\u5C01\u9762\u4E0E\u5E03\u5C40");
      const layoutRow = document.createElement("div");
      layoutRow.className = "sd-row";
      const layoutLbl = document.createElement("span");
      layoutLbl.textContent = "\u5E03\u5C40\u6A21\u5F0F";
      layoutRow.append(
        layoutLbl,
        makeSegmented(
          [
            { label: "\u7ECF\u5178\u53CC\u680F", value: "split" },
            { label: "\u5C45\u4E2D\u7EAF\u6B4C\u8BCD", value: "lyricOnly" }
          ],
          this.cfg.layoutMode,
          (v) => this.patchConfig({ layoutMode: v }, true)
        )
      );
      const coverRow = document.createElement("div");
      coverRow.className = "sd-row";
      const coverLbl = document.createElement("span");
      coverLbl.textContent = "\u5C01\u9762\u6837\u5F0F";
      coverRow.append(
        coverLbl,
        makeSegmented(
          [
            { label: "\u5706\u89D2\u5361\u7247", value: "card" },
            { label: "\u9ED1\u80F6\u5531\u7247", value: "vinyl" }
          ],
          this.cfg.coverStyle,
          (v) => this.patchConfig({ coverStyle: v }, true)
        )
      );
      sLayout.append(
        layoutRow,
        coverRow,
        makeSlider(
          "\u5C01\u9762\u5C3A\u5BF8",
          this.cfg.coverSize,
          240,
          440,
          10,
          (v) => `${Math.round(v)}px`,
          (v) => this.patchConfig({ coverSize: v })
        ),
        makeSlider(
          "\u5361\u7247\u5706\u89D2",
          this.cfg.coverRadius,
          0,
          36,
          2,
          (v) => `${Math.round(v)}px`,
          (v) => this.patchConfig({ coverRadius: v })
        )
      );
      const sLyric = makeSection("\u6B4C\u8BCD");
      const alignRow = document.createElement("div");
      alignRow.className = "sd-row";
      const alignLbl = document.createElement("span");
      alignLbl.textContent = "\u5BF9\u9F50\u65B9\u5F0F";
      alignRow.append(
        alignLbl,
        makeSegmented(
          [
            { label: "\u5DE6\u5BF9\u9F50", value: "left" },
            { label: "\u5C45\u4E2D", value: "center" }
          ],
          this.cfg.lyricAlign,
          (v) => this.patchConfig({ lyricAlign: v }, true)
        )
      );
      const weightRow = document.createElement("div");
      weightRow.className = "sd-row";
      const weightLbl = document.createElement("span");
      weightLbl.textContent = "\u6B4C\u8BCD\u5B57\u91CD";
      weightRow.append(
        weightLbl,
        makeSegmented(
          [
            { label: "\u9002\u4E2D", value: 500 },
            { label: "\u534A\u7C97", value: 600 },
            { label: "\u7C97\u4F53", value: 700 }
          ],
          this.cfg.lyricFontWeight,
          (v) => this.patchConfig({ lyricFontWeight: v }, true)
        )
      );
      sLyric.append(
        makeToggle(
          "\u9010\u5B57\u5361\u62C9 OK \u9AD8\u4EAE",
          this.cfg.karaoke,
          (v) => this.patchConfig({ karaoke: v }, true)
        ),
        makeToggle(
          "\u663E\u793A\u7FFB\u8BD1",
          this.cfg.showTranslation,
          (v) => this.patchConfig({ showTranslation: v }, true)
        ),
        makeToggle(
          "\u663E\u793A\u7F57\u9A6C\u97F3",
          this.cfg.showRomaji,
          (v) => this.patchConfig({ showRomaji: v }, true)
        ),
        makeToggle(
          "\u975E\u5F53\u524D\u884C\u666F\u6DF1\u6A21\u7CCA",
          this.cfg.lyricBlur,
          (v) => this.patchConfig({ lyricBlur: v }, true)
        ),
        alignRow,
        weightRow,
        makeSlider(
          "\u5B57\u53F7\u5927\u5C0F",
          this.cfg.lyricFontSize,
          20,
          44,
          1,
          (v) => `${Math.round(v)}px`,
          (v) => this.patchConfig({ lyricFontSize: v })
        ),
        makeSlider(
          "\u884C\u95F4\u8DDD",
          this.cfg.lyricLineGap,
          6,
          26,
          2,
          (v) => `${Math.round(v)}px`,
          (v) => this.patchConfig({ lyricLineGap: v })
        ),
        makeSlider(
          "\u666F\u6DF1\u6A21\u7CCA\u5F3A\u5EA6",
          this.cfg.lyricBlurPx,
          0,
          5,
          0.5,
          (v) => `${v.toFixed(1)}px`,
          (v) => this.patchConfig({ lyricBlurPx: v })
        ),
        makeSlider(
          "\u6B4C\u8BCD\u65F6\u95F4\u504F\u79FB",
          this.cfg.lyricOffsetMs,
          -2e3,
          2e3,
          50,
          (v) => `${Math.round(v)}ms`,
          (v) => this.patchConfig({ lyricOffsetMs: v })
        )
      );
      const sMisc = makeSection("\u4EA4\u4E92");
      sMisc.append(
        makeToggle(
          "\u9ED8\u8BA4\u64AD\u653E\u9875\uFF08\u70B9\u5C01\u9762\u8FDB\u5165\uFF0CShift \u8FDB\u539F\u7248\uFF09",
          this.cfg.hijackCoverClick,
          (v) => this.patchConfig({ hijackCoverClick: v }, true)
        ),
        makeToggle(
          "\u542F\u52A8\u7F51\u6613\u4E91\u65F6\u9ED8\u8BA4\u8FDB\u5165\u6C89\u6D78\u9875",
          this.cfg.openOnStartup,
          (v) => this.patchConfig({ openOnStartup: v }, true)
        ),
        makeToggle(
          "\u9759\u6B62 4 \u79D2\u81EA\u52A8\u9690\u85CF\u63A7\u4EF6",
          this.cfg.autoHideControls,
          (v) => this.patchConfig({ autoHideControls: v }, true)
        ),
        makeToggle(
          "\u4E3B\u754C\u9762\u663E\u793A\u300C\u6C89\u6D78\u300D\u6309\u94AE",
          this.cfg.showFloatingTrigger,
          (v) => this.patchConfig({ showFloatingTrigger: v }, true)
        )
      );
      body.append(sBg, sLayout, sLyric, sMisc);
    }
    syncPlayState() {
      const isPlaying = this.ctx.ncm.getPlayingState() === "Playing";
      this.overlayEl.classList.toggle("is-playing", isPlaying);
      const icon = isPlaying ? ICON_PAUSE : ICON_PLAY;
      this.playBtn.innerHTML = icon;
      this.compactPlayBtn.innerHTML = icon;
    }
    makeMetaLink(label, route) {
      const btn = document.createElement("button");
      btn.className = "meta-link";
      btn.type = "button";
      btn.textContent = label;
      btn.title = label;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.ctx.ncm.navigate(route)) {
          this.close();
        }
      });
      return btn;
    }
    renderSubMeta(target, artists, albumName, albumId, includeAlbum) {
      const nodes = [];
      if (Array.isArray(artists)) {
        const valid = artists.filter(
          (a) => Boolean(a && typeof a === "object" && typeof a.name === "string")
        );
        valid.forEach((artist, idx) => {
          if (idx > 0) {
            const sep = document.createElement("span");
            sep.className = "meta-sep";
            sep.textContent = " / ";
            nodes.push(sep);
          }
          const rawId = artist.id !== void 0 && artist.id !== null ? String(artist.id).trim() : "";
          if (rawId && rawId !== "0") {
            nodes.push(this.makeMetaLink(artist.name, `/userDetail/artist/${rawId}`));
          } else {
            const span = document.createElement("span");
            span.textContent = artist.name;
            nodes.push(span);
          }
        });
      }
      if (includeAlbum && albumName) {
        if (nodes.length > 0) {
          const sep = document.createElement("span");
          sep.className = "meta-sep";
          sep.textContent = " \xB7 ";
          nodes.push(sep);
        }
        if (albumId && albumId !== "0") {
          nodes.push(this.makeMetaLink(albumName, `/album/${albumId}`));
        } else {
          const span = document.createElement("span");
          span.textContent = albumName;
          nodes.push(span);
        }
      }
      target.replaceChildren(...nodes);
    }
    syncTrackMeta() {
      const playing = this.ctx.ncm.getPlayingSong();
      this.currentTrackId = String(playing?.resourceTrackId ?? "");
      const title = this.ctx.ncm.getResourceName() || "\u672A\u5728\u64AD\u653E";
      const artists = this.ctx.ncm.getResourceArtists();
      const albumObj = playing?.curTrack?.album;
      const albumName = typeof albumObj?.name === "string" ? albumObj.name : "";
      const albumIdRaw = albumObj?.id ?? playing?.resourceAlbumId;
      const albumId = albumIdRaw !== void 0 && albumIdRaw !== null ? String(albumIdRaw).trim() : "";
      this.titleEl.textContent = title;
      this.renderSubMeta(this.subEl, artists, albumName, albumId, true);
      this.compactTitleEl.textContent = title;
      this.renderSubMeta(
        this.compactSubEl,
        artists,
        albumName,
        albumId,
        !formatArtists(artists)
      );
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
        if (this.compactThumbEl.getAttribute("src") !== cover) {
          this.compactThumbEl.setAttribute("src", cover);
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
      this.updateLyricHighlight(clamped * 1e3 + this.cfg.lyricOffsetMs, true);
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
      this.currentLines.forEach((line) => {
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
        this.updateLyricHighlight(this.currentSeconds * 1e3 + this.cfg.lyricOffsetMs, true);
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
    openSettings() {
      this.isSettingsOpen = true;
      this.renderSettingsDrawer();
      this.overlayEl.classList.add("settings-open");
      this.settingsBtn.classList.add("active");
      this.resetIdleTimer();
    }
    closeSettings() {
      this.isSettingsOpen = false;
      this.overlayEl.classList.remove("settings-open");
      this.settingsBtn.classList.remove("active");
      this.resetIdleTimer();
    }
    toggleSettings() {
      if (this.isSettingsOpen) {
        this.closeSettings();
      } else {
        this.openSettings();
      }
    }
    open() {
      this.isOpen = true;
      this.syncTrackMeta();
      if (this.cfg.backgroundStyle === "wallpaper") {
        this.syncWallpaperSource();
      }
      void this.ensureLyrics(this.currentTrackId);
      this.overlayEl.classList.add("open");
      this.resetIdleTimer();
      if (this.activeLineIndex >= 0 && this.lineEls[this.activeLineIndex]) {
        this.scrollActiveIntoCenter(this.lineEls[this.activeLineIndex], true);
      } else {
        this.updateLyricHighlight(this.currentSeconds * 1e3 + this.cfg.lyricOffsetMs, true);
      }
    }
    close() {
      this.closeSettings();
      this.isOpen = false;
      this.overlayEl.classList.remove("open", "idle-hide");
      if (this.idleTimer) {
        clearTimeout(this.idleTimer);
        this.idleTimer = null;
      }
    }
    toggle() {
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    }
    dispose() {
      if (this.idleTimer) {
        clearTimeout(this.idleTimer);
        this.idleTimer = null;
      }
      if (this.saveTimer) {
        clearTimeout(this.saveTimer);
        this.saveTimer = null;
      }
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
    description: "\u64AD\u653E\u9875\u5185\u53F3\u4E0A\u89D2\u300C\u8BBE\u7F6E\u300D\u5B9E\u65F6\u8C03\u53C2\uFF0CAlt+P \u5F00\u5173\uFF1B\u8FD9\u91CC\u4EC5\u7BA1\u7406\u4E3B\u754C\u9762\u5165\u53E3\u3002",
    pages: ["main"],
    defaultConfig: DEFAULT_CONFIG,
    configSchema: [
      { key: "showFloatingTrigger", label: "\u4E3B\u754C\u9762\u53F3\u4E0B\u89D2\u300C\u6C89\u6D78\u300D\u5165\u53E3", type: "boolean" }
    ],
    activate(ctx) {
      app?.dispose();
      app = new RefinedNowPlayingApp(ctx);
      ctx.log.info("Refined Now Playing activated (Alt+P to toggle, in-page settings ready)");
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
