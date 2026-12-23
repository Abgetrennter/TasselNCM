import type { DisposeFn, TasselContext, TasselModule } from "../../runtime/src/types";

export interface TinyNcmConfig extends Record<string, unknown> {
  enabled: boolean;
  fontFamily: string;
  accentColor: string;
  hidePodcast: boolean;
  hideCommunity: boolean;
  hidePrivateFm: boolean;
  hideMyAudio: boolean;
}

let activeCtx: TasselContext<TinyNcmConfig> | null = null;
let styleDispose: DisposeFn | null = null;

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

  return rules.join("\n");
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
}

export const tinyNcmModule: TasselModule<TinyNcmConfig> = {
  id: "tiny-ncm",
  name: "界面精简 (TinyNCM)",
  description: "自定义全局字体、强调色变量，并隐藏不需要的左侧导航入口。",
  pages: ["main"],
  defaultConfig: {
    enabled: false,
    fontFamily: "",
    accentColor: "",
    hidePodcast: false,
    hideCommunity: false,
    hidePrivateFm: false,
    hideMyAudio: false,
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
    if (styleDispose) {
      styleDispose();
      styleDispose = null;
    }
    activeCtx = null;
  },
};
