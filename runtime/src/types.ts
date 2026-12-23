export type TasselPageKind = "main" | "subapp";

export type DisposeFn = () => void;

export interface TasselBootstrap {
  port: number;
  token: string;
  version: string;
  page: TasselPageKind;
  ncmVersion: string;
}

export interface TasselProbeSummary {
  mainUrl: string;
  hybridAppChunkUrl: string;
  lastInjectionPage: string;
  observedCount: number;
  injectionCount: number;
}

export interface TasselMeta {
  version: string;
  ncmVersion: string;
  dataDir: string;
  port: number;
  probe: TasselProbeSummary;
}

export interface ExternalModuleManifest {
  id: string;
  name: string;
  version: string;
  entry: string;
  style?: string;
  pages: TasselPageKind[];
  isDev: boolean;
}

export interface TasselLogApi {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

export interface TasselConfigScope<TConfig extends Record<string, unknown>> {
  get(): TConfig;
  set(partial: Partial<TConfig>): Promise<void>;
  subscribe(listener: (next: TConfig, prev: TConfig) => void): DisposeFn;
}

export interface TasselStyleScope {
  inject(css: string): DisposeFn;
}

export interface TasselDomScope {
  waitFor(selector: string, timeoutMs?: number): Promise<Element | null>;
  observe(
    target: Node,
    options: MutationObserverInit,
    callback: MutationCallback,
  ): DisposeFn;
}

export interface TasselContext<
  TConfig extends Record<string, unknown> = Record<string, unknown>,
> {
  page: TasselPageKind;
  config: TasselConfigScope<TConfig>;
  style: TasselStyleScope;
  dom: TasselDomScope;
  ncm: NcmApi;
  log: TasselLogApi;
}

export interface TasselModule<
  TConfig extends Record<string, unknown> = Record<string, unknown>,
> {
  id: string;
  name: string;
  description: string;
  pages: TasselPageKind[];
  defaultConfig: TConfig;
  activate(ctx: TasselContext<TConfig>): void | Promise<void>;
  deactivate?(): void | Promise<void>;
  onConfigChange?(next: TConfig, prev: TConfig): void;
}

export interface ReduxStore {
  getState(): Record<string, unknown>;
  dispatch(action: unknown): unknown;
  subscribe(listener: () => void): () => void;
}

export interface NcmStoreInspection {
  available: boolean;
  methodNames: string[];
  topKeys: string[];
  playingKeys: string[];
  lyricKeys: string[];
}

export interface NcmApi {
  isReady(): boolean;
  waitForReady(timeoutMs?: number): Promise<boolean>;
  getState(): Record<string, unknown> | null;
  getPlayingSong(): Record<string, unknown> | null;
  getPlayingState(): string | null;
  getPlayingList(): Record<string, unknown> | null;
  getLyricState(): Record<string, unknown> | null;
  getResourceName(): string | null;
  getResourceArtists(): unknown[] | null;
  dispatch(action: unknown): unknown;
  subscribe<T>(
    selector: (state: Record<string, unknown>) => T,
    onChange: (next: T, prev: T) => void,
  ): DisposeFn;
  inspectStore(): NcmStoreInspection;
}

export interface TasselGlobalApi {
  version: string;
  page: TasselPageKind;
  ncm: NcmApi;
  meta(): Promise<TasselMeta>;
  getConfig(): Promise<Record<string, Record<string, unknown>>>;
  setModuleConfig(
    moduleId: string,
    partial: Record<string, unknown>,
  ): Promise<void>;
  listModules(): Promise<{
    builtin: string[];
    external: ExternalModuleManifest[];
    active: string[];
    errors: Array<{ id: string; message: string }>;
  }>;
  reload(): Promise<void>;
}

declare global {
  interface Window {
    __TASSEL_BOOTSTRAP__?: TasselBootstrap;
    __TASSEL_INITIALIZED__?: boolean;
    tassel?: TasselGlobalApi;
  }
}
