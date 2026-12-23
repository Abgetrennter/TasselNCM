import type { DisposeFn, TasselContext, TasselModule } from "../../runtime/src/types";

export interface SecondaryWindowsConfig extends Record<string, unknown> {
  enabled: boolean;
  fontFamily: string;
  thinScrollbar: boolean;
}

let activeCtx: TasselContext<SecondaryWindowsConfig> | null = null;
let styleDispose: DisposeFn | null = null;

function apply(ctx: TasselContext<SecondaryWindowsConfig>, cfg: SecondaryWindowsConfig): void {
  if (styleDispose) {
    styleDispose();
    styleDispose = null;
  }
  const font = cfg.fontFamily.trim();
  const css = `
${
  font
    ? `html, body, button, input { font-family: ${font}, "Segoe UI Variable", "Microsoft YaHei UI", sans-serif !important; }`
    : ""
}
${
  cfg.thinScrollbar
    ? `
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 999px; }`
    : ""
}
`;
  styleDispose = ctx.style.inject(css);
}

export const secondaryWindowsModule: TasselModule<SecondaryWindowsConfig> = {
  id: "secondary-windows",
  name: "次级窗口美化",
  description: "为 subapp 次级窗口同步一致的字体与细滚动条样式。",
  pages: ["subapp"],
  defaultConfig: {
    enabled: true,
    fontFamily: "",
    thinScrollbar: true,
  },
  configSchema: [
    { key: "fontFamily", label: "全局字体", type: "string", placeholder: "留空使用默认" },
    { key: "thinScrollbar", label: "极简细滚动条", type: "boolean" },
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
