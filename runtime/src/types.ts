export type TasselPageKind = "main" | "subapp";

export type CornerMode = "default" | "none" | "round" | "roundSmall";

export type NcmPlaybackState = "End" | "Stop" | "Pause" | "Playing";

export type Md3SchemeVariant = "tonalSpot" | "vibrant" | "expressive" | "fidelity";

export type ThemeMode = "auto" | "dark" | "light";

export interface Md3Palette {
  seedHex: string;
  isDark: boolean;
  variant: Md3SchemeVariant;
  sourceUrl: string;
  primary: string;
  primaryRgb: string;
  onPrimary: string;
  onPrimaryRgb: string;
  primaryContainer: string;
  primaryContainerRgb: string;
  onPrimaryContainer: string;
  onPrimaryContainerRgb: string;
  secondary: string;
  secondaryRgb: string;
  secondaryContainer: string;
  secondaryContainerRgb: string;
  tertiary: string;
  tertiaryRgb: string;
  surface: string;
  surfaceRgb: string;
  surfaceContainerLowest: string;
  surfaceContainerLowestRgb: string;
  surfaceContainerLow: string;
  surfaceContainerLowRgb: string;
  surfaceContainer: string;
  surfaceContainerRgb: string;
  surfaceContainerHigh: string;
  surfaceContainerHighRgb: string;
  surfaceContainerHighest: string;
  surfaceContainerHighestRgb: string;
  onSurface: string;
  onSurfaceRgb: string;
  onSurfaceVariant: string;
  onSurfaceVariantRgb: string;
  outline: string;
  outlineRgb: string;
  outlineVariant: string;
  outlineVariantRgb: string;
}

export interface ThemeOptions {
  colorSource?: "cover" | "custom";
  customSeed?: string;
  mode?: ThemeMode;
  variant?: Md3SchemeVariant;
}

export interface TasselThemeApi {
  getPalette(): Md3Palette;
  setOptions(options: ThemeOptions): Promise<Md3Palette>;
  refresh(): Promise<Md3Palette>;
  subscribe(listener: (palette: Md3Palette) => void): DisposeFn;
}

export interface DynamicLyricWordLike {
  time: number;
  duration: number;
  word: string;
}

export interface LyricLineLike {
  time: number;
  duration: number;
  original: string;
  translated?: string;
  romaji?: string;
  words?: DynamicLyricWordLike[];
}

export interface LyricProgressLike {
  index: number;
  current: LyricLineLike | null;
  next: LyricLineLike | null;
  basicProgress: number;
}

export interface TasselLyricsApi {
  parseLrc(lrcText: string): Array<{ time: number; text: string }>;
  parseYrc(yrcText: string): LyricLineLike[];
  mergeLyrics(sources: {
    yrc?: string;
    lrc?: string;
    tlyric?: string;
    romalrc?: string;
  }): LyricLineLike[];
  extractLyricsFromReduxState(lyricSlice: Record<string, unknown> | null): LyricLineLike[];
  evaluateLyricProgress(lines: LyricLineLike[], currentTimeMs: number): LyricProgressLike;
  fetchLyricsById(trackId: string): Promise<LyricLineLike[]>;
}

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

export interface FileDialogFilter {
  name: string;
  pattern: string;
}

export interface FileDialogOptions {
  title?: string;
  filters?: FileDialogFilter[];
}

export interface FileDialogResult {
  cancelled: boolean;
  path: string;
}

export interface RegisteredMediaResult {
  id: string;
  url: string;
}

export interface CornerResult {
  ok: boolean;
  mode: CornerMode;
  appliedCount: number;
}

export type ConfigFieldSchema =
  | {
      key: string;
      label: string;
      type: "boolean";
      description?: string;
    }
  | {
      key: string;
      label: string;
      type: "string";
      placeholder?: string;
      description?: string;
    }
  | {
      key: string;
      label: string;
      type: "color";
      description?: string;
    }
  | {
      key: string;
      label: string;
      type: "number";
      min: number;
      max: number;
      step?: number;
      unit?: string;
      description?: string;
    }
  | {
      key: string;
      label: string;
      type: "select";
      options: Array<{ label: string; value: string }>;
      description?: string;
    }
  | {
      key: string;
      label: string;
      type: "file";
      filters?: FileDialogFilter[];
      dialogTitle?: string;
      description?: string;
    };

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

export interface TasselWindowScope {
  setCorner(mode: CornerMode): Promise<CornerResult>;
}

export interface TasselMediaScope {
  pickFile(options?: FileDialogOptions): Promise<FileDialogResult>;
  register(localPath: string): Promise<RegisteredMediaResult>;
}

export interface TasselContext<
  TConfig extends Record<string, unknown> = Record<string, unknown>,
> {
  page: TasselPageKind;
  config: TasselConfigScope<TConfig>;
  style: TasselStyleScope;
  dom: TasselDomScope;
  window: TasselWindowScope;
  media: TasselMediaScope;
  ncm: NcmApi;
  theme: TasselThemeApi;
  lyrics: TasselLyricsApi;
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
  configSchema?: ConfigFieldSchema[];
  activate(ctx: TasselContext<TConfig>): void | Promise<void>;
  deactivate?(): void | Promise<void>;
  onConfigChange?(next: TConfig, prev: TConfig): void;
}

export interface RegisteredModuleSnapshot {
  id: string;
  name: string;
  description: string;
  pages: TasselPageKind[];
  enabled: boolean;
  active: boolean;
  isExternal?: boolean;
  error?: string;
  config: Record<string, unknown>;
  configSchema: ConfigFieldSchema[];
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

export interface NcmPlaylistSummary {
  id: string;
  name: string;
  coverImgUrl: string;
  playCount: number;
  trackCount: number;
  specialType?: number;
}

export interface NcmApi {
  isReady(): boolean;
  waitForReady(timeoutMs?: number): Promise<boolean>;
  getState(): Record<string, unknown> | null;
  getPlayingSong(): Record<string, unknown> | null;
  getPlayingState(): NcmPlaybackState | null;
  getPlayingStateCode(): number | null;
  getPlayingList(): Record<string, unknown> | null;
  getLyricState(): Record<string, unknown> | null;
  getResourceName(): string | null;
  getResourceArtists(): unknown[] | null;
  getHostPlaylists(): {
    created: NcmPlaylistSummary[];
    collected: NcmPlaylistSummary[];
  };
  navigate(pathname: string): boolean;
  dispatch(action: unknown): unknown;
  requestLyricsRefresh(): void;
  onPlayProgress(callback: (seconds: number) => void): DisposeFn;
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
  theme: TasselThemeApi;
  lyrics: TasselLyricsApi;
  meta(): Promise<TasselMeta>;
  getConfig(): Promise<Record<string, Record<string, unknown>>>;
  setModuleConfig(
    moduleId: string,
    partial: Record<string, unknown>,
  ): Promise<void>;
  setModuleEnabled(moduleId: string, enabled: boolean): Promise<void>;
  reloadExternalModules(): Promise<void>;
  listModules(): Promise<{
    builtin: string[];
    external: ExternalModuleManifest[];
    active: string[];
    errors: Array<{ id: string; message: string }>;
  }>;
  openSettings(): void;
  closeSettings(): void;
  toggleSettings(): void;
  setSettingsPreview(clear: boolean): void;
  reload(): Promise<void>;
}

interface NativeCommandBridge {
  appendRegisterCall?: (
    name: string,
    namespace: string,
    fn: (...args: unknown[]) => void,
  ) => void;
  removeRegisterCall?: (
    name: string,
    namespace: string,
    fn: (...args: unknown[]) => void,
  ) => void;
}

interface NativeChannelRegisterCall {
  (eventName: string, callback: (...args: unknown[]) => void): void;
  __HACKED__?: boolean;
}

interface NativeChannel {
  registerCall?: NativeChannelRegisterCall;
  call?: (command: string, callback: unknown, params?: unknown) => void;
}

declare global {
  interface Window {
    __TASSEL_BOOTSTRAP__?: TasselBootstrap;
    __TASSEL_INITIALIZED__?: boolean;
    tassel?: TasselGlobalApi;
    channel?: NativeChannel;
    legacyNativeCmder?: NativeCommandBridge;
    dbg?: {
      Command?: NativeCommandBridge;
      [key: string]: unknown;
    };
  }
}
