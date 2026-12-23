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

  // ../external-modules/material-you-theme/src/index.ts
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });
  var activeCtx = null;
  var styleDispose = null;
  function buildThemeCss(cfg) {
    const rowHeight = cfg.density === "compact" ? "44px" : cfg.density === "comfortable" ? "62px" : "52px";
    const surfaceBlock = cfg.surfaceTint ? `
html[data-tassel-md3="on"] {
  --colorBackground: var(--tassel-md3-surface) !important;
  --colorBackgroundWhite: var(--tassel-md3-surface-container-low) !important;
  --colorFunction2: rgba(var(--tassel-md3-surface-container-rgb), 0.72) !important;
  --colorFunction3: rgba(var(--tassel-md3-surface-container-low-rgb), 0.92) !important;
  --colorFunction4: var(--tassel-md3-surface-container-high) !important;
  --colorFunction5: rgba(var(--tassel-md3-outline-variant-rgb), 0.45) !important;
  --colorFunction6: rgba(var(--tassel-md3-surface-container-rgb), 0.78) !important;
  --colorFunction7: rgba(var(--tassel-md3-on-surface-rgb), 0.78) !important;
  --colorFunction8: var(--tassel-md3-on-surface) !important;
  --colorFunction9: rgba(var(--tassel-md3-primary-rgb), 0.08) !important;
  --colorFunction10: rgba(var(--tassel-md3-primary-rgb), 0.14) !important;
  --colorFunction15: var(--tassel-md3-surface-container-highest) !important;
  --colorFunction17: var(--tassel-md3-surface-container-high) !important;
  --colorBlack1: var(--tassel-md3-on-surface) !important;
  --colorBlack2: rgba(var(--tassel-md3-on-surface-rgb), 0.9) !important;
  --colorBlack3: rgba(var(--tassel-md3-on-surface-rgb), 0.8) !important;
  --colorBlack4: rgba(var(--tassel-md3-on-surface-rgb), 0.7) !important;
  --colorBlack5: rgba(var(--tassel-md3-on-surface-rgb), 0.6) !important;
  --colorBlack6: rgba(var(--tassel-md3-on-surface-rgb), 0.52) !important;
  --colorBlack7: rgba(var(--tassel-md3-on-surface-rgb), 0.42) !important;
  --colorBlack8: rgba(var(--tassel-md3-on-surface-rgb), 0.3) !important;
  --colorBlack9: rgba(var(--tassel-md3-on-surface-rgb), 0.24) !important;
  --colorBlack10: rgba(var(--tassel-md3-on-surface-rgb), 0.12) !important;
  --colorBlack11: rgba(var(--tassel-md3-on-surface-rgb), 0.07) !important;
  --colorBlack12: rgba(var(--tassel-md3-on-surface-rgb), 0.04) !important;
  --colorSidebar1: var(--tassel-md3-on-surface) !important;
  --colorSidebar2: rgba(var(--tassel-md3-on-surface-rgb), 0.74) !important;
  --colorSidebar3: rgba(var(--tassel-md3-on-surface-rgb), 0.62) !important;
  --colorSidebar4: rgba(var(--tassel-md3-on-surface-rgb), 0.44) !important;
  --colorSidebar5: rgba(var(--tassel-md3-on-surface-rgb), 0.12) !important;
  --colorSidebar6: rgba(var(--tassel-md3-primary-rgb), 0.09) !important;
  --colorSidebar7: rgba(var(--tassel-md3-primary-rgb), 0.05) !important;
}

html[data-tassel-md3="on"]:not([data-tassel-bg="on"]) #page_pc_main_tab {
  background-color: var(--tassel-md3-surface-container-low) !important;
  transition: background-color 280ms ease;
}

html[data-tassel-md3="on"]:not([data-tassel-bg="on"]) [class*="RightContainer_"],
html[data-tassel-md3="on"]:not([data-tassel-bg="on"]) #page_pc_home {
  background-color: var(--tassel-md3-surface) !important;
  transition: background-color 280ms ease;
}

html[data-tassel-md3="on"][data-tassel-bg="on"] #page_pc_main_tab {
  background-color: rgba(var(--tassel-md3-surface-container-low-rgb), 0.42) !important;
}

html[data-tassel-md3="on"][data-tassel-bg="on"] [class*="RightContainer_"] {
  background-color: rgba(var(--tassel-md3-surface-rgb), 0.34) !important;
}
` : "";
    return `
html[data-tassel-md3="on"] {
  --colorPrimary1: var(--tassel-md3-primary) !important;
  --colorPrimary2: rgba(var(--tassel-md3-primary-rgb), 0.9) !important;
  --colorPrimary3: rgba(var(--tassel-md3-primary-rgb), 0.8) !important;
  --colorPrimary4: rgba(var(--tassel-md3-primary-rgb), 0.6) !important;
  --colorPrimary5: rgba(var(--tassel-md3-primary-rgb), 0.4) !important;
  --colorPrimary6: rgba(var(--tassel-md3-primary-rgb), 0.3) !important;
  --colorPrimary7: rgba(var(--tassel-md3-primary-rgb), 0.12) !important;
  --colorPrimary8: rgba(var(--tassel-md3-primary-rgb), 0.08) !important;
  --colorSecondary1_1: var(--tassel-md3-primary) !important;
  --colorSecondary1_2: var(--tassel-md3-tertiary) !important;
  --colorSidebar9: var(--tassel-md3-primary-container) !important;
  --colorSidebar10: var(--tassel-md3-primary-container) !important;
  --colorSidebar11: var(--tassel-md3-on-primary-container) !important;
  --colorSidebar12: var(--tassel-md3-primary) !important;
  --colorFunction11: var(--tassel-md3-primary) !important;
  --colorFunction12: var(--tassel-md3-primary) !important;
}
${surfaceBlock}
/* MD3 rounded sidebar nav pills (keep crisp contrast on selected item) */
html[data-tassel-md3="on"] #page_pc_main_nav [class*="item"],
html[data-tassel-md3="on"] #page_pc_main_tab li,
html[data-tassel-md3="on"] #page_pc_main_tab a {
  border-radius: 999px !important;
  transition: background-color 180ms ease, color 180ms ease;
}
html[data-tassel-md3="on"] #page_pc_main_tab li[class*="active"],
html[data-tassel-md3="on"] #page_pc_main_tab li[class*="selected"],
html[data-tassel-md3="on"] #page_pc_main_tab a[class*="active"],
html[data-tassel-md3="on"] #page_pc_main_tab [class*="selected"] {
  background: var(--tassel-md3-primary-container) !important;
  color: var(--tassel-md3-on-primary-container) !important;
}
html[data-tassel-md3="on"] #page_pc_main_tab li[class*="active"] *,
html[data-tassel-md3="on"] #page_pc_main_tab li[class*="selected"] *,
html[data-tassel-md3="on"] #page_pc_main_tab a[class*="active"] *,
html[data-tassel-md3="on"] #page_pc_main_tab [class*="selected"] * {
  background: transparent !important;
  color: var(--tassel-md3-on-primary-container) !important;
}
html[data-tassel-md3="on"] #page_pc_main_tab [class*="selected"] svg {
  fill: var(--tassel-md3-on-primary-container) !important;
}
/* Give the main bottom play/pause circle crisp MD3 contrast */
html[data-tassel-md3="on"] [class*="PlayBar_"] .cmd-button-circle,
html[data-tassel-md3="on"] [class*="playBar_"] .cmd-button-circle,
html[data-tassel-md3="on"] [class*="BottomBar_"] .cmd-button-circle {
  color: var(--tassel-md3-on-primary) !important;
}

/* Keep icon-only surface buttons clean; only tint non-icon primary CTA buttons */
html[data-tassel-md3="on"] .cmd-button-surfacePri:not(.cmd-button-with-icon-only),
html[data-tassel-md3="on"] .cmd-button-surface-pri:not(.cmd-button-with-icon-only) {
  background-color: var(--tassel-md3-primary-container) !important;
  color: var(--tassel-md3-on-primary-container) !important;
  border-radius: 999px !important;
  transition: background-color 180ms ease, transform 120ms ease;
}
html[data-tassel-md3="on"] .cmd-button-surfacePri.cmd-button-with-icon-only,
html[data-tassel-md3="on"] .cmd-button-surface-pri.cmd-button-with-icon-only {
  background-color: transparent !important;
  color: var(--tassel-md3-on-surface) !important;
}
html[data-tassel-md3="on"] .cmd-button-surfacePri.cmd-button-with-icon-only:hover,
html[data-tassel-md3="on"] .cmd-button-surface-pri.cmd-button-with-icon-only:hover {
  background-color: rgba(var(--tassel-md3-primary-rgb), 0.14) !important;
  color: var(--tassel-md3-primary) !important;
}

/* Soft tinted bottom player bar */
html[data-tassel-md3="on"] [class*="PlayBar_"],
html[data-tassel-md3="on"] [class*="playBar_"],
html[data-tassel-md3="on"] [class*="BottomBar_"] {
  background-color: rgba(var(--tassel-md3-surface-container-rgb), 0.88) !important;
  border-top: 1px solid rgba(var(--tassel-md3-outline-variant-rgb), 0.4) !important;
  backdrop-filter: blur(18px);
}

/* List density tuning */
html[data-tassel-md3="on"] [class*="SongRow_"],
html[data-tassel-md3="on"] [class*="TrackItem_"],
html[data-tassel-md3="on"] [class*="song-item"] {
  min-height: ${rowHeight} !important;
  border-radius: 12px !important;
  transition: background-color 140ms ease;
}

/* Clean rounded scrollbars */
html[data-tassel-md3="on"] ::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}
html[data-tassel-md3="on"] ::-webkit-scrollbar-track {
  background: transparent;
}
html[data-tassel-md3="on"] ::-webkit-scrollbar-thumb {
  background: rgba(var(--tassel-md3-outline-rgb), 0.35);
  border-radius: 999px;
}
html[data-tassel-md3="on"] ::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--tassel-md3-primary-rgb), 0.65);
}
`;
  }
  function applyTheme(ctx, cfg) {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.setAttribute("data-tassel-md3", "on");
    }
    void ctx.theme.setOptions({
      colorSource: cfg.colorSource,
      customSeed: cfg.customSeed,
      mode: cfg.mode,
      variant: cfg.scheme
    });
    if (styleDispose) {
      styleDispose();
      styleDispose = null;
    }
    styleDispose = ctx.style.inject(buildThemeCss(cfg));
  }
  var materialYouThemeModule = {
    id: "material-you-theme",
    name: "Material You \u52A8\u6001\u4E3B\u9898",
    description: "\u57FA\u4E8E\u5C01\u9762\u52A8\u6001\u53D6\u8272\uFF08MD3 HCT\uFF09\u6620\u5C04\u7F51\u6613\u4E91 3.1.33 \u8BBE\u8BA1 Token\uFF0C\u652F\u6301\u5916\u90E8\u70ED\u91CD\u8F7D\u3002",
    pages: ["main"],
    defaultConfig: {
      enabled: true,
      colorSource: "cover",
      customSeed: "#6750a4",
      mode: "auto",
      scheme: "tonalSpot",
      density: "normal",
      surfaceTint: true
    },
    configSchema: [
      {
        key: "colorSource",
        label: "\u53D6\u8272\u6765\u6E90",
        type: "select",
        options: [
          { label: "\u8DDF\u968F\u5F53\u524D\u6B4C\u66F2\u5C01\u9762", value: "cover" },
          { label: "\u81EA\u5B9A\u4E49\u79CD\u5B50\u8272", value: "custom" }
        ]
      },
      { key: "customSeed", label: "\u81EA\u5B9A\u4E49\u79CD\u5B50\u8272", type: "color" },
      {
        key: "mode",
        label: "\u660E\u6697\u6A21\u5F0F",
        type: "select",
        options: [
          { label: "\u8DDF\u968F\u7F51\u6613\u4E91", value: "auto" },
          { label: "\u6DF1\u8272", value: "dark" },
          { label: "\u6D45\u8272", value: "light" }
        ]
      },
      {
        key: "scheme",
        label: "MD3 \u914D\u8272\u98CE\u683C",
        type: "select",
        options: [
          { label: "Tonal Spot\uFF08\u67D4\u548C\u9ED8\u8BA4\uFF09", value: "tonalSpot" },
          { label: "Vibrant\uFF08\u9C9C\u6D3B\uFF09", value: "vibrant" },
          { label: "Expressive\uFF08\u8868\u73B0\u529B\uFF09", value: "expressive" },
          { label: "Fidelity\uFF08\u5FE0\u5B9E\u539F\u8272\uFF09", value: "fidelity" }
        ]
      },
      {
        key: "density",
        label: "\u5217\u8868\u5BC6\u5EA6",
        type: "select",
        options: [
          { label: "\u7D27\u51D1", value: "compact" },
          { label: "\u6807\u51C6", value: "normal" },
          { label: "\u8212\u5C55", value: "comfortable" }
        ]
      },
      { key: "surfaceTint", label: "\u67D3\u8272\u80CC\u666F\u4E0E\u6587\u5B57\u8868\u9762", type: "boolean" }
    ],
    activate(ctx) {
      activeCtx = ctx;
      applyTheme(ctx, ctx.config.get());
      ctx.log.info("Material You dynamic theme activated");
    },
    onConfigChange(next) {
      if (activeCtx) {
        applyTheme(activeCtx, next);
      }
    },
    deactivate() {
      if (styleDispose) {
        styleDispose();
        styleDispose = null;
      }
      if (typeof document !== "undefined" && document.documentElement) {
        document.documentElement.removeAttribute("data-tassel-md3");
      }
      activeCtx = null;
    }
  };
  var index_default = materialYouThemeModule;
  return __toCommonJS(index_exports);
})();
return (__tasselModuleExport && __tasselModuleExport.default) ? __tasselModuleExport.default : __tasselModuleExport;
