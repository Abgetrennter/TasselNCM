import {
  argbFromHex,
  Hct,
  hexFromArgb,
  QuantizerCelebi,
  SchemeExpressive,
  SchemeFidelity,
  SchemeTonalSpot,
  SchemeVibrant,
  Score,
  type DynamicScheme,
} from "@material/material-color-utilities";
import type {
  DisposeFn,
  Md3Palette,
  Md3SchemeVariant,
  NcmApi,
  TasselThemeApi,
  ThemeMode,
  ThemeOptions,
} from "../types";

export const DEFAULT_SEED_HEX = "#ec4141";
const THEME_STYLE_ID = "tassel-theme-vars";
const MAX_COVER_CACHE = 20;

function argbToRgbTuple(argb: number): string {
  const r = (argb >> 16) & 0xff;
  const g = (argb >> 8) & 0xff;
  const b = argb & 0xff;
  return `${r}, ${g}, ${b}`;
}

function normalizeHex(raw: string | undefined, fallback = DEFAULT_SEED_HEX): string {
  if (!raw || typeof raw !== "string") {
    return fallback;
  }
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

function createScheme(
  seedArgb: number,
  isDark: boolean,
  variant: Md3SchemeVariant,
): DynamicScheme {
  const hct = Hct.fromInt(seedArgb);
  switch (variant) {
    case "vibrant":
      return new SchemeVibrant(hct, isDark, 0);
    case "expressive":
      return new SchemeExpressive(hct, isDark, 0);
    case "fidelity":
      return new SchemeFidelity(hct, isDark, 0);
    case "tonalSpot":
    default:
      return new SchemeTonalSpot(hct, isDark, 0);
  }
}

export function computeMd3Palette(
  seedArgb: number,
  isDark: boolean,
  variant: Md3SchemeVariant = "tonalSpot",
  sourceUrl = "",
): Md3Palette {
  const scheme = createScheme(seedArgb, isDark, variant);
  return {
    seedHex: hexFromArgb(seedArgb).toLowerCase(),
    isDark,
    variant,
    sourceUrl,
    primary: hexFromArgb(scheme.primary).toLowerCase(),
    primaryRgb: argbToRgbTuple(scheme.primary),
    onPrimary: hexFromArgb(scheme.onPrimary).toLowerCase(),
    onPrimaryRgb: argbToRgbTuple(scheme.onPrimary),
    primaryContainer: hexFromArgb(scheme.primaryContainer).toLowerCase(),
    primaryContainerRgb: argbToRgbTuple(scheme.primaryContainer),
    onPrimaryContainer: hexFromArgb(scheme.onPrimaryContainer).toLowerCase(),
    onPrimaryContainerRgb: argbToRgbTuple(scheme.onPrimaryContainer),
    secondary: hexFromArgb(scheme.secondary).toLowerCase(),
    secondaryRgb: argbToRgbTuple(scheme.secondary),
    secondaryContainer: hexFromArgb(scheme.secondaryContainer).toLowerCase(),
    secondaryContainerRgb: argbToRgbTuple(scheme.secondaryContainer),
    tertiary: hexFromArgb(scheme.tertiary).toLowerCase(),
    tertiaryRgb: argbToRgbTuple(scheme.tertiary),
    surface: hexFromArgb(scheme.surface).toLowerCase(),
    surfaceRgb: argbToRgbTuple(scheme.surface),
    surfaceContainerLowest: hexFromArgb(scheme.surfaceContainerLowest).toLowerCase(),
    surfaceContainerLowestRgb: argbToRgbTuple(scheme.surfaceContainerLowest),
    surfaceContainerLow: hexFromArgb(scheme.surfaceContainerLow).toLowerCase(),
    surfaceContainerLowRgb: argbToRgbTuple(scheme.surfaceContainerLow),
    surfaceContainer: hexFromArgb(scheme.surfaceContainer).toLowerCase(),
    surfaceContainerRgb: argbToRgbTuple(scheme.surfaceContainer),
    surfaceContainerHigh: hexFromArgb(scheme.surfaceContainerHigh).toLowerCase(),
    surfaceContainerHighRgb: argbToRgbTuple(scheme.surfaceContainerHigh),
    surfaceContainerHighest: hexFromArgb(scheme.surfaceContainerHighest).toLowerCase(),
    surfaceContainerHighestRgb: argbToRgbTuple(scheme.surfaceContainerHighest),
    onSurface: hexFromArgb(scheme.onSurface).toLowerCase(),
    onSurfaceRgb: argbToRgbTuple(scheme.onSurface),
    onSurfaceVariant: hexFromArgb(scheme.onSurfaceVariant).toLowerCase(),
    onSurfaceVariantRgb: argbToRgbTuple(scheme.onSurfaceVariant),
    outline: hexFromArgb(scheme.outline).toLowerCase(),
    outlineRgb: argbToRgbTuple(scheme.outline),
    outlineVariant: hexFromArgb(scheme.outlineVariant).toLowerCase(),
    outlineVariantRgb: argbToRgbTuple(scheme.outlineVariant),
  };
}

function buildPaletteCss(p: Md3Palette): string {
  return `:root {
  --tassel-md3-seed: ${p.seedHex};
  --tassel-md3-primary: ${p.primary};
  --tassel-md3-primary-rgb: ${p.primaryRgb};
  --tassel-md3-on-primary: ${p.onPrimary};
  --tassel-md3-on-primary-rgb: ${p.onPrimaryRgb};
  --tassel-md3-primary-container: ${p.primaryContainer};
  --tassel-md3-primary-container-rgb: ${p.primaryContainerRgb};
  --tassel-md3-on-primary-container: ${p.onPrimaryContainer};
  --tassel-md3-on-primary-container-rgb: ${p.onPrimaryContainerRgb};
  --tassel-md3-secondary: ${p.secondary};
  --tassel-md3-secondary-rgb: ${p.secondaryRgb};
  --tassel-md3-secondary-container: ${p.secondaryContainer};
  --tassel-md3-secondary-container-rgb: ${p.secondaryContainerRgb};
  --tassel-md3-tertiary: ${p.tertiary};
  --tassel-md3-tertiary-rgb: ${p.tertiaryRgb};
  --tassel-md3-surface: ${p.surface};
  --tassel-md3-surface-rgb: ${p.surfaceRgb};
  --tassel-md3-surface-container-lowest: ${p.surfaceContainerLowest};
  --tassel-md3-surface-container-lowest-rgb: ${p.surfaceContainerLowestRgb};
  --tassel-md3-surface-container-low: ${p.surfaceContainerLow};
  --tassel-md3-surface-container-low-rgb: ${p.surfaceContainerLowRgb};
  --tassel-md3-surface-container: ${p.surfaceContainer};
  --tassel-md3-surface-container-rgb: ${p.surfaceContainerRgb};
  --tassel-md3-surface-container-high: ${p.surfaceContainerHigh};
  --tassel-md3-surface-container-high-rgb: ${p.surfaceContainerHighRgb};
  --tassel-md3-surface-container-highest: ${p.surfaceContainerHighest};
  --tassel-md3-surface-container-highest-rgb: ${p.surfaceContainerHighestRgb};
  --tassel-md3-on-surface: ${p.onSurface};
  --tassel-md3-on-surface-rgb: ${p.onSurfaceRgb};
  --tassel-md3-on-surface-variant: ${p.onSurfaceVariant};
  --tassel-md3-on-surface-variant-rgb: ${p.onSurfaceVariantRgb};
  --tassel-md3-outline: ${p.outline};
  --tassel-md3-outline-rgb: ${p.outlineRgb};
  --tassel-md3-outline-variant: ${p.outlineVariant};
  --tassel-md3-outline-variant-rgb: ${p.outlineVariantRgb};
}`;
}

function parseRgbBrightness(value: string): number | null {
  const m = value.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!m) return null;
  const r = Number(m[1]);
  const g = Number(m[2]);
  const b = Number(m[3]);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return null;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function detectNcmDarkMode(): boolean {
  if (typeof window === "undefined") {
    return true;
  }
  try {
    const theme = window.localStorage?.getItem("currentTheme") ?? "";
    if (theme) {
      if (/^dark/i.test(theme)) return true;
      if (/^(light|red)$/i.test(theme)) return false;
    }
  } catch {
    // Ignore storage access errors.
  }
  try {
    const rootStyle = document.documentElement?.getAttribute("style") ?? "";
    const match = rootStyle.match(/--colorBackground\s*:\s*([^;]+)/i);
    if (match) {
      const lum = parseRgbBrightness(match[1]);
      if (lum !== null) return lum < 128;
    }
    const computed = window.getComputedStyle(document.documentElement);
    const bg = computed.getPropertyValue("--colorBackground");
    const lum = parseRgbBrightness(bg);
    if (lum !== null) return lum < 128;
  } catch {
    // Fall back to dark mode.
  }
  return true;
}

function withThumbnailParam(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.indexOf("?") !== -1) return trimmed;
  if (/^https?:\/\/[^/]*music\.126\.net\//i.test(trimmed)) {
    return `${trimmed}?param=64y64`;
  }
  return trimmed;
}

export async function extractSeedFromImageUrl(url: string): Promise<number | null> {
  if (typeof document === "undefined" || typeof Image === "undefined") {
    return null;
  }
  const src = withThumbnailParam(url);
  if (!src) {
    return null;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let settled = false;
    const finish = (val: number | null) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(val);
      }
    };
    const timer = setTimeout(() => finish(null), 5000);

    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          finish(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size).data;
        const pixels: number[] = [];
        for (let i = 0; i < imageData.length; i += 4) {
          const a = imageData[i + 3];
          if (a < 200) continue;
          const r = imageData[i];
          const g = imageData[i + 1];
          const b = imageData[i + 2];
          const argb = ((a << 24) | (r << 16) | (g << 8) | b) >>> 0;
          pixels.push(argb);
        }
        if (pixels.length === 0) {
          finish(null);
          return;
        }
        const quantized = QuantizerCelebi.quantize(pixels, 128);
        const ranked = Score.score(quantized, {
          desired: 1,
          fallbackColorARGB: argbFromHex(DEFAULT_SEED_HEX),
          filter: true,
        });
        finish(ranked.length > 0 ? ranked[0] : null);
      } catch {
        // Canvas tainted or decode error -> gracefully fall back.
        finish(null);
      }
    };
    img.onerror = () => finish(null);
    img.src = src;
  });
}

function writeThemeStyle(palette: Md3Palette): void {
  if (typeof document === "undefined") {
    return;
  }
  let el = document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = THEME_STYLE_ID;
    (document.head ?? document.documentElement).appendChild(el);
  }
  el.textContent = buildPaletteCss(palette);
}

export function createThemeService(ncm: NcmApi): TasselThemeApi {
  let colorSource: "cover" | "custom" = "cover";
  let customSeed = DEFAULT_SEED_HEX;
  let mode: ThemeMode = "auto";
  let variant: Md3SchemeVariant = "tonalSpot";

  const seedCache = new Map<string, number>();
  const listeners = new Set<(palette: Md3Palette) => void>();
  let currentPalette = computeMd3Palette(
    argbFromHex(DEFAULT_SEED_HEX),
    detectNcmDarkMode(),
    variant,
    "",
  );
  let lastObservedCoverUrl = "";
  let refreshSeq = 0;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let observersAttached = false;

  const resolveIsDark = (): boolean => {
    if (mode === "dark") return true;
    if (mode === "light") return false;
    return detectNcmDarkMode();
  };

  const applyPalette = (next: Md3Palette): Md3Palette => {
    currentPalette = next;
    writeThemeStyle(next);
    for (const listener of listeners) {
      try {
        listener(next);
      } catch {
        // Keep subscribers isolated.
      }
    }
    return next;
  };

  const readCurrentCoverUrl = (): string => {
    const playing = ncm.getPlayingSong();
    const raw = playing?.resourceCoverUrl;
    return typeof raw === "string" ? raw.trim() : "";
  };

  const cacheSeed = (url: string, argb: number): void => {
    if (seedCache.has(url)) {
      seedCache.delete(url);
    }
    seedCache.set(url, argb);
    while (seedCache.size > MAX_COVER_CACHE) {
      const oldest = seedCache.keys().next().value;
      if (oldest === undefined) break;
      seedCache.delete(oldest);
    }
  };

  const refresh = async (): Promise<Md3Palette> => {
    const seq = ++refreshSeq;
    const isDark = resolveIsDark();

    if (colorSource === "custom") {
      const hex = normalizeHex(customSeed);
      return applyPalette(computeMd3Palette(argbFromHex(hex), isDark, variant, ""));
    }

    const coverUrl = readCurrentCoverUrl();
    if (!coverUrl) {
      return applyPalette(
        computeMd3Palette(argbFromHex(DEFAULT_SEED_HEX), isDark, variant, ""),
      );
    }

    const cached = seedCache.get(coverUrl);
    if (cached !== undefined) {
      return applyPalette(computeMd3Palette(cached, isDark, variant, coverUrl));
    }

    const extracted = await extractSeedFromImageUrl(coverUrl);
    if (seq !== refreshSeq) {
      return currentPalette;
    }
    if (extracted !== null) {
      cacheSeed(coverUrl, extracted);
      return applyPalette(computeMd3Palette(extracted, isDark, variant, coverUrl));
    }
    return applyPalette(
      computeMd3Palette(argbFromHex(DEFAULT_SEED_HEX), isDark, variant, coverUrl),
    );
  };

  const scheduleRefresh = (delayMs = 120): void => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      void refresh();
    }, delayMs);
  };

  const ensureObservers = (): void => {
    if (observersAttached || typeof window === "undefined") {
      return;
    }
    observersAttached = true;

    void ncm.waitForReady(15000).then((ready) => {
      if (!ready) return;
      lastObservedCoverUrl = readCurrentCoverUrl();
      if (lastObservedCoverUrl) {
        scheduleRefresh(0);
      }
      ncm.subscribe(
        (state) => {
          const p = state.playing as Record<string, unknown> | undefined;
          return typeof p?.resourceCoverUrl === "string" ? p.resourceCoverUrl : "";
        },
        (coverUrl) => {
          if (coverUrl === lastObservedCoverUrl) return;
          lastObservedCoverUrl = coverUrl;
          if (colorSource === "cover") {
            scheduleRefresh(80);
          }
        },
      );
    });

    if (typeof MutationObserver !== "undefined" && document.documentElement) {
      let lastDark = resolveIsDark();
      const observer = new MutationObserver(() => {
        if (mode !== "auto") return;
        const nextDark = resolveIsDark();
        if (nextDark !== lastDark) {
          lastDark = nextDark;
          scheduleRefresh(60);
        }
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["style"],
      });
    }
  };

  if (typeof document !== "undefined") {
    writeThemeStyle(currentPalette);
    ensureObservers();
  }

  return {
    getPalette(): Md3Palette {
      return currentPalette;
    },

    async setOptions(options: ThemeOptions): Promise<Md3Palette> {
      if (options.colorSource === "cover" || options.colorSource === "custom") {
        colorSource = options.colorSource;
      }
      if (typeof options.customSeed === "string") {
        customSeed = normalizeHex(options.customSeed, customSeed);
      }
      if (options.mode === "auto" || options.mode === "dark" || options.mode === "light") {
        mode = options.mode;
      }
      if (
        options.variant === "tonalSpot" ||
        options.variant === "vibrant" ||
        options.variant === "expressive" ||
        options.variant === "fidelity"
      ) {
        variant = options.variant;
      }
      return refresh();
    },

    refresh,

    subscribe(listener: (palette: Md3Palette) => void): DisposeFn {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
