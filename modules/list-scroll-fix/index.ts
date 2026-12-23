import type { DisposeFn, TasselContext, TasselModule } from "../../runtime/src/types";

export interface ListScrollFixConfig extends Record<string, unknown> {
  enabled: boolean;
  thinScrollbar: boolean;
}

let activeCtx: TasselContext<ListScrollFixConfig> | null = null;
let styleDispose: DisposeFn | null = null;

function apply(ctx: TasselContext<ListScrollFixConfig>, cfg: ListScrollFixConfig): void {
  if (styleDispose) {
    styleDispose();
    styleDispose = null;
  }
  const css = `
[class*="StyledScrollContainer_"],
[class*="LeftScrollContainer_"] {
  overscroll-behavior: contain;
  scroll-behavior: auto;
}
${
  cfg.thinScrollbar
    ? `
[class*="StyledScrollContainer_"]::-webkit-scrollbar,
[class*="LeftScrollContainer_"]::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
[class*="StyledScrollContainer_"]::-webkit-scrollbar-track,
[class*="LeftScrollContainer_"]::-webkit-scrollbar-track {
  background: transparent;
}
[class*="StyledScrollContainer_"]::-webkit-scrollbar-thumb,
[class*="LeftScrollContainer_"]::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.18);
  border-radius: 999px;
}
[class*="StyledScrollContainer_"]::-webkit-scrollbar-thumb:hover,
[class*="LeftScrollContainer_"]::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.34);
}`
    : ""
}
`;
  styleDispose = ctx.style.inject(css);
}

export const listScrollFixModule: TasselModule<ListScrollFixConfig> = {
  id: "list-scroll-fix",
  name: "列表滚动修复",
  description: "阻止滚动穿透并优化 NCM 3.1 歌单与侧边栏滚动条表现。",
  pages: ["main"],
  defaultConfig: {
    enabled: true,
    thinScrollbar: true,
  },
  configSchema: [{ key: "thinScrollbar", label: "极简半透明细滚动条", type: "boolean" }],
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
