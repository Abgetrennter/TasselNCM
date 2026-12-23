import type {
  CornerMode,
  CornerResult,
  DisposeFn,
  ExternalModuleManifest,
  FileDialogOptions,
  FileDialogResult,
  NcmApi,
  RegisteredMediaResult,
  RegisteredModuleSnapshot,
  TasselContext,
  TasselLogApi,
  TasselLyricsApi,
  TasselModule,
  TasselPageKind,
  TasselThemeApi,
} from "./types";

export interface ModuleHostBridge {
  getConfig(): Promise<Record<string, Record<string, unknown>>>;
  putModuleConfig(
    moduleId: string,
    config: Record<string, unknown>,
  ): Promise<void>;
  setWindowCorner?(mode: CornerMode): Promise<CornerResult>;
  openFileDialog?(options?: FileDialogOptions): Promise<FileDialogResult>;
  registerMedia?(localPath: string): Promise<RegisteredMediaResult>;
  listExternalModules(): Promise<ExternalModuleManifest[]>;
  fetchExternalModuleText?(moduleId: string, relPath: string): Promise<string>;
  sendLog(
    level: "INFO" | "WARN" | "ERROR",
    tag: string,
    message: string,
  ): Promise<void>;
}

export interface StyleAdapter {
  inject(moduleId: string, css: string): DisposeFn;
}

export interface ObserverAdapter {
  observe(
    target: Node,
    options: MutationObserverInit,
    callback: MutationCallback,
  ): DisposeFn;
  waitFor(selector: string, timeoutMs: number): Promise<Element | null>;
}

export interface ModuleHostOptions {
  page: TasselPageKind;
  bridge: ModuleHostBridge;
  ncm: NcmApi;
  theme?: TasselThemeApi;
  lyrics?: TasselLyricsApi;
  styleAdapter?: StyleAdapter;
  observerAdapter?: ObserverAdapter;
}

interface ActiveRecord {
  module: TasselModule<Record<string, unknown>>;
  config: Record<string, unknown>;
  disposers: DisposeFn[];
  configListeners: Set<
    (next: Record<string, unknown>, prev: Record<string, unknown>) => void
  >;
}

function defaultStyleAdapter(): StyleAdapter {
  return {
    inject(moduleId: string, css: string): DisposeFn {
      if (typeof document === "undefined") {
        return () => {};
      }
      const el = document.createElement("style");
      el.setAttribute("data-tassel-module", moduleId);
      el.textContent = css;
      (document.head ?? document.documentElement).appendChild(el);
      return () => {
        el.remove();
      };
    },
  };
}

function defaultObserverAdapter(): ObserverAdapter {
  return {
    observe(
      target: Node,
      options: MutationObserverInit,
      callback: MutationCallback,
    ): DisposeFn {
      if (typeof MutationObserver === "undefined") {
        return () => {};
      }
      const observer = new MutationObserver(callback);
      observer.observe(target, options);
      return () => observer.disconnect();
    },

    waitFor(selector: string, timeoutMs: number): Promise<Element | null> {
      if (typeof document === "undefined") {
        return Promise.resolve(null);
      }
      const immediate = document.querySelector(selector);
      if (immediate) {
        return Promise.resolve(immediate);
      }
      return new Promise((resolve) => {
        const observer = new MutationObserver(() => {
          const found = document.querySelector(selector);
          if (found) {
            clearTimeout(timer);
            observer.disconnect();
            resolve(found);
          }
        });
        const timer = setTimeout(() => {
          observer.disconnect();
          resolve(null);
        }, timeoutMs);
        observer.observe(document.documentElement, {
          childList: true,
          subtree: true,
        });
      });
    },
  };
}

export class ModuleHost {
  private readonly page: TasselPageKind;
  private readonly bridge: ModuleHostBridge;
  private readonly ncm: NcmApi;
  private readonly theme: TasselThemeApi;
  private readonly lyrics: TasselLyricsApi;
  private readonly styleAdapter: StyleAdapter;
  private readonly observerAdapter: ObserverAdapter;

  private readonly registry = new Map<string, TasselModule<Record<string, unknown>>>();
  private readonly builtinIds = new Set<string>();
  private readonly externalIds = new Set<string>();
  private readonly externalStyles = new Map<string, string>();
  private readonly active = new Map<string, ActiveRecord>();
  private externalManifests: ExternalModuleManifest[] = [];
  private allConfigs: Record<string, Record<string, unknown>> = {};
  private errors = new Map<string, string>();
  private changeListeners = new Set<() => void>();

  constructor(options: ModuleHostOptions) {
    this.page = options.page;
    this.bridge = options.bridge;
    this.ncm = options.ncm;
    this.theme = options.theme ?? ({
      getPalette: () => {
        throw new Error("Theme service unavailable");
      },
      setOptions: async () => {
        throw new Error("Theme service unavailable");
      },
      refresh: async () => {
        throw new Error("Theme service unavailable");
      },
      subscribe: () => () => {},
    } as TasselThemeApi);
    this.lyrics = options.lyrics ?? ({
      parseLrc: () => [],
      parseYrc: () => [],
      mergeLyrics: () => [],
      extractLyricsFromReduxState: () => [],
      evaluateLyricProgress: () => ({
        index: -1,
        current: null,
        next: null,
        basicProgress: -1,
      }),
      fetchLyricsById: async () => [],
    } as TasselLyricsApi);
    this.styleAdapter = options.styleAdapter ?? defaultStyleAdapter();
    this.observerAdapter = options.observerAdapter ?? defaultObserverAdapter();
  }

  register<TConfig extends Record<string, unknown>>(
    module: TasselModule<TConfig>,
  ): void {
    this.builtinIds.add(module.id);
    this.externalIds.delete(module.id);
    this.registry.set(
      module.id,
      module as unknown as TasselModule<Record<string, unknown>>,
    );
  }

  onChange(listener: () => void): DisposeFn {
    this.changeListeners.add(listener);
    return () => {
      this.changeListeners.delete(listener);
    };
  }

  private emitChange(): void {
    for (const listener of this.changeListeners) {
      try {
        listener();
      } catch {
        // Keep UI listeners isolated.
      }
    }
  }

  private getMergedConfig(
    mod: TasselModule<Record<string, unknown>>,
  ): Record<string, unknown> {
    const saved = this.allConfigs[mod.id];
    return {
      ...mod.defaultConfig,
      ...(saved && typeof saved === "object" ? saved : {}),
    };
  }

  private isModuleEnabled(mod: TasselModule<Record<string, unknown>>): boolean {
    const merged = this.getMergedConfig(mod);
    return merged.enabled !== false;
  }

  private makeLogger(moduleId: string): TasselLogApi {
    return {
      info: (msg) => void this.bridge.sendLog("INFO", `mod:${moduleId}`, msg),
      warn: (msg) => void this.bridge.sendLog("WARN", `mod:${moduleId}`, msg),
      error: (msg) => void this.bridge.sendLog("ERROR", `mod:${moduleId}`, msg),
    };
  }

  private async loadExternalModules(): Promise<void> {
    if (!this.bridge.fetchExternalModuleText) {
      this.externalManifests = [];
      return;
    }
    try {
      this.externalManifests = await this.bridge.listExternalModules();
    } catch {
      this.externalManifests = [];
      return;
    }

    for (const manifest of this.externalManifests) {
      if (!manifest.pages.includes(this.page)) {
        continue;
      }
      if (this.builtinIds.has(manifest.id)) {
        await this.bridge.sendLog(
          "WARN",
          `ext:${manifest.id}`,
          "Skipped external module because a built-in module uses the same id",
        );
        continue;
      }
      try {
        const code = await this.bridge.fetchExternalModuleText(
          manifest.id,
          manifest.entry,
        );
        const factory = new Function("tassel", code) as (
          api: unknown,
        ) => unknown;
        const globalApi =
          typeof window !== "undefined" ? window.tassel : undefined;
        const loaded = factory(globalApi) as
          | TasselModule<Record<string, unknown>>
          | undefined;
        if (!loaded || typeof loaded !== "object" || typeof loaded.activate !== "function") {
          throw new Error("Module entry must return a TasselModule object with activate()");
        }
        const normalized: TasselModule<Record<string, unknown>> = {
          ...loaded,
          id: manifest.id,
          name: loaded.name || manifest.name,
          pages: Array.isArray(loaded.pages) && loaded.pages.length > 0
            ? loaded.pages
            : manifest.pages,
          defaultConfig: loaded.defaultConfig ?? { enabled: true },
        };
        if (manifest.style) {
          try {
            const css = await this.bridge.fetchExternalModuleText(
              manifest.id,
              manifest.style,
            );
            this.externalStyles.set(manifest.id, css);
          } catch (styleErr) {
            const msg = styleErr instanceof Error ? styleErr.message : String(styleErr);
            await this.bridge.sendLog(
              "WARN",
              `ext:${manifest.id}`,
              `Failed to load optional style ${manifest.style}: ${msg}`,
            );
          }
        }
        this.externalIds.add(manifest.id);
        this.registry.set(manifest.id, normalized);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        this.errors.set(manifest.id, message);
        await this.bridge.sendLog(
          "ERROR",
          `ext:${manifest.id}`,
          `Failed to load external module: ${message}`,
        );
      }
    }
  }

  async activateAll(): Promise<void> {
    this.errors.clear();
    this.allConfigs = await this.bridge.getConfig();
    await this.loadExternalModules();

    for (const mod of this.registry.values()) {
      if (!mod.pages.includes(this.page)) {
        continue;
      }
      if (!this.isModuleEnabled(mod)) {
        continue;
      }
      await this.activateModule(mod);
    }
    this.emitChange();
  }

  async reloadExternalModules(): Promise<void> {
    for (const id of Array.from(this.externalIds)) {
      await this.deactivateModule(id);
      this.registry.delete(id);
      this.externalStyles.delete(id);
      this.errors.delete(id);
      this.externalIds.delete(id);
    }

    this.allConfigs = await this.bridge.getConfig();
    await this.loadExternalModules();

    for (const id of this.externalIds) {
      const mod = this.registry.get(id);
      if (!mod || !mod.pages.includes(this.page)) {
        continue;
      }
      if (!this.isModuleEnabled(mod)) {
        continue;
      }
      await this.activateModule(mod);
    }
    this.emitChange();
  }

  private async activateModule(
    mod: TasselModule<Record<string, unknown>>,
  ): Promise<void> {
    if (this.active.has(mod.id)) {
      return;
    }

    this.errors.delete(mod.id);
    const mergedConfig = this.getMergedConfig(mod);

    const record: ActiveRecord = {
      module: mod,
      config: mergedConfig,
      disposers: [],
      configListeners: new Set(),
    };

    const ctx: TasselContext<Record<string, unknown>> = {
      page: this.page,
      ncm: this.ncm,
      theme: this.theme,
      lyrics: this.lyrics,
      log: this.makeLogger(mod.id),
      config: {
        get: () => ({ ...record.config }),
        set: async (partial) => {
          await this.setModuleConfig(mod.id, partial);
        },
        subscribe: (listener) => {
          record.configListeners.add(listener);
          return () => {
            record.configListeners.delete(listener);
          };
        },
      },
      style: {
        inject: (css) => {
          const dispose = this.styleAdapter.inject(mod.id, css);
          record.disposers.push(dispose);
          return dispose;
        },
      },
      dom: {
        waitFor: (selector, timeoutMs = 10000) =>
          this.observerAdapter.waitFor(selector, timeoutMs),
        observe: (target, options, callback) => {
          const dispose = this.observerAdapter.observe(target, options, callback);
          record.disposers.push(dispose);
          return dispose;
        },
      },
      window: {
        setCorner: async (mode) => {
          if (!this.bridge.setWindowCorner) {
            return { ok: false, mode, appliedCount: 0 };
          }
          return this.bridge.setWindowCorner(mode);
        },
      },
      media: {
        pickFile: async (options) => {
          if (!this.bridge.openFileDialog) {
            return { cancelled: true, path: "" };
          }
          return this.bridge.openFileDialog(options);
        },
        register: async (localPath) => {
          if (!this.bridge.registerMedia) {
            throw new Error("Media registry bridge is unavailable");
          }
          return this.bridge.registerMedia(localPath);
        },
      },
    };

    try {
      const preloadCss = this.externalStyles.get(mod.id);
      if (preloadCss) {
        const dispose = this.styleAdapter.inject(mod.id, preloadCss);
        record.disposers.push(dispose);
      }
      await mod.activate(ctx);
      this.active.set(mod.id, record);
    } catch (err) {
      this.runDisposers(record);
      const message = err instanceof Error ? err.message : String(err);
      this.errors.set(mod.id, message);
      await this.bridge.sendLog(
        "ERROR",
        `mod:${mod.id}`,
        `activate failed: ${message}`,
      );
    }
  }

  private runDisposers(record: ActiveRecord): void {
    while (record.disposers.length > 0) {
      const dispose = record.disposers.pop();
      try {
        dispose?.();
      } catch {
        // Ignore disposer failures during cleanup.
      }
    }
    record.configListeners.clear();
  }

  async deactivateModule(moduleId: string): Promise<void> {
    const record = this.active.get(moduleId);
    if (!record) {
      return;
    }
    this.active.delete(moduleId);
    try {
      await record.module.deactivate?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await this.bridge.sendLog(
        "WARN",
        `mod:${moduleId}`,
        `deactivate failed: ${message}`,
      );
    } finally {
      this.runDisposers(record);
    }
  }

  async deactivateAll(): Promise<void> {
    for (const id of Array.from(this.active.keys())) {
      await this.deactivateModule(id);
    }
    this.emitChange();
  }

  async setModuleEnabled(moduleId: string, enabled: boolean): Promise<void> {
    const mod = this.registry.get(moduleId);
    await this.setModuleConfig(moduleId, { enabled });
    if (!mod || !mod.pages.includes(this.page)) {
      this.emitChange();
      return;
    }
    if (enabled) {
      await this.activateModule(mod);
    } else {
      await this.deactivateModule(moduleId);
    }
    this.emitChange();
  }

  async setModuleConfig(
    moduleId: string,
    partial: Record<string, unknown>,
  ): Promise<void> {
    const mod = this.registry.get(moduleId);
    const record = this.active.get(moduleId);
    const prev = record
      ? { ...record.config }
      : mod
        ? this.getMergedConfig(mod)
        : { ...(this.allConfigs[moduleId] ?? {}) };
    const next = { ...prev, ...partial };
    await this.bridge.putModuleConfig(moduleId, next);
    this.allConfigs[moduleId] = next;

    if (record) {
      record.config = next;
      try {
        record.module.onConfigChange?.(next, prev);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        this.errors.set(moduleId, message);
      }
      for (const listener of record.configListeners) {
        try {
          listener(next, prev);
        } catch {
          // Keep config notifications isolated.
        }
      }
    }
    this.emitChange();
  }

  listRegisteredModules(): RegisteredModuleSnapshot[] {
    return Array.from(this.registry.values()).map((mod) => {
      const config = this.getMergedConfig(mod);
      return {
        id: mod.id,
        name: mod.name,
        description: mod.description,
        pages: [...mod.pages],
        enabled: config.enabled !== false,
        active: this.active.has(mod.id),
        isExternal: this.externalIds.has(mod.id),
        error: this.errors.get(mod.id),
        config,
        configSchema: mod.configSchema ? [...mod.configSchema] : [],
      };
    });
  }

  summary() {
    return {
      builtin: Array.from(this.builtinIds),
      external: [...this.externalManifests],
      active: Array.from(this.active.keys()),
      errors: Array.from(this.errors.entries()).map(([id, message]) => ({
        id,
        message,
      })),
    };
  }
}
