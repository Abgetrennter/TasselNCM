import { actionEnhancementModule } from "../../modules/action-enhancement";
import { bgEnhancedModule } from "../../modules/bg-enhanced";
import { listScrollFixModule } from "../../modules/list-scroll-fix";
import { roundCornerModule } from "../../modules/round-corner";
import { secondaryWindowsModule } from "../../modules/secondary-windows";
import { taskbarLyricsBridgeModule } from "../../modules/taskbar-lyrics-bridge";
import { tinyNcmModule } from "../../modules/tiny-ncm";
import { TasselBridge } from "./bridge";
import { ModuleHost } from "./module-host";
import { createNcmApi } from "./ncm";
import type { TasselGlobalApi, TasselModule } from "./types";
import { SettingsPanel } from "./ui/settings-panel";

const diagnosticsSmokeModule: TasselModule<{ enabled: boolean }> = {
  id: "diagnostics-smoke",
  name: "运行时诊断",
  description: "启动时等待网易云 Redux Store 就绪并记录状态摘要到 tassel.log。",
  pages: ["main", "subapp"],
  defaultConfig: { enabled: true },
  activate(ctx) {
    ctx.log.info(`Activated on page=${ctx.page}; waiting for Redux store...`);
    void ctx.ncm.waitForReady(10000).then((ready) => {
      if (!ready) {
        ctx.log.warn(`Redux store not found within 10s on page=${ctx.page}`);
        return;
      }
      const info = ctx.ncm.inspectStore();
      ctx.log.info(
        `Store ready on page=${ctx.page}: topKeys=${info.topKeys.length}, playingState=${ctx.ncm.getPlayingState() ?? "unknown"}, lyricKeys=[${info.lyricKeys.join(",")}]`,
      );
    });
  },
};

function init(): void {
  if (typeof window === "undefined") {
    return;
  }
  if (window.__TASSEL_INITIALIZED__) {
    return;
  }
  const bootstrap = window.__TASSEL_BOOTSTRAP__;
  if (!bootstrap) {
    console.warn("[TasselNCM] Missing window.__TASSEL_BOOTSTRAP__");
    return;
  }
  window.__TASSEL_INITIALIZED__ = true;

  const bridge = new TasselBridge(bootstrap);
  const ncm = createNcmApi();
  const host = new ModuleHost({
    page: bootstrap.page,
    bridge,
    ncm,
  });

  host.register(diagnosticsSmokeModule);
  host.register(roundCornerModule);
  host.register(bgEnhancedModule);
  host.register(tinyNcmModule);
  host.register(actionEnhancementModule);
  host.register(listScrollFixModule);
  host.register(secondaryWindowsModule);
  host.register(taskbarLyricsBridgeModule);

  let settingsPanel: SettingsPanel | null = null;
  const api: TasselGlobalApi = {
    version: bootstrap.version,
    page: bootstrap.page,
    ncm,
    meta: () => bridge.getMeta(),
    getConfig: () => bridge.getConfig(),
    setModuleConfig: (moduleId, partial) => host.setModuleConfig(moduleId, partial),
    setModuleEnabled: (moduleId, enabled) => host.setModuleEnabled(moduleId, enabled),
    listModules: async () => host.summary(),
    openSettings: () => settingsPanel?.open(),
    closeSettings: () => settingsPanel?.close(),
    toggleSettings: () => settingsPanel?.toggle(),
    setSettingsPreview: (clear) => settingsPanel?.setPreviewClear(clear),
    reload: async () => {
      await host.deactivateAll();
      await host.activateAll();
    },
  };

  window.tassel = api;

  const boot = () => {
    if (bootstrap.page === "main" && document.body && !settingsPanel) {
      settingsPanel = new SettingsPanel({
        version: bootstrap.version,
        ncmVersion: bootstrap.ncmVersion,
        host,
        bridge,
      });
    }
    void host.activateAll().then(() => {
      const s = host.summary();
      console.log(
        `[TasselNCM v${bootstrap.version}] Ready on page=${bootstrap.page} (active=${s.active.join(", ")})`,
      );
    });
  };

  if (document.body) {
    boot();
  } else {
    window.addEventListener("DOMContentLoaded", boot, { once: true });
  }
}

init();
