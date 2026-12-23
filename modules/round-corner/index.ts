import type { CornerMode, TasselContext, TasselModule } from "../../runtime/src/types";

export interface RoundCornerConfig extends Record<string, unknown> {
  enabled: boolean;
  mode: CornerMode;
}

let activeCtx: TasselContext<RoundCornerConfig> | null = null;

async function apply(ctx: TasselContext<RoundCornerConfig>, mode: CornerMode): Promise<void> {
  const res = await ctx.window.setCorner(mode);
  ctx.log.info(`Applied window corner mode=${mode} (windows=${res.appliedCount})`);
}

export const roundCornerModule: TasselModule<RoundCornerConfig> = {
  id: "round-corner",
  name: "窗口圆角",
  description: "通过 Win11 DWM 原生属性控制网易云主窗口与次级窗口圆角。",
  pages: ["main", "subapp"],
  defaultConfig: {
    enabled: true,
    mode: "round",
  },
  configSchema: [
    {
      key: "mode",
      label: "圆角样式",
      type: "select",
      options: [
        { label: "标准圆角 (Win11 默认)", value: "round" },
        { label: "小圆角", value: "roundSmall" },
        { label: "直角 (无圆角)", value: "none" },
        { label: "系统默认", value: "default" },
      ],
    },
  ],
  async activate(ctx) {
    activeCtx = ctx;
    await apply(ctx, ctx.config.get().mode);
  },
  async onConfigChange(next, prev) {
    if (activeCtx && next.mode !== prev.mode) {
      await apply(activeCtx, next.mode);
    }
  },
  async deactivate() {
    if (activeCtx) {
      await activeCtx.window.setCorner("default");
      activeCtx = null;
    }
  },
};
