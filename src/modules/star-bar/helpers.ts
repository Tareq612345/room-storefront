/**
 * @file src/modules/star-bar/helpers.ts
 * @purpose Pure constants, 3-speed timing profiles, lightweight wave density presets, and color blending utilities for @modules/star-bar.
 */

import type { StarSlotKey } from "@modules/universes/components/raVectorData";
import type {
  EffectSpeedTier,
  StarBarConfig,
  WaveLightnessTier,
} from "./schema";

export const STAR_BAR_PAGE_KEY = "__isolated_star_bar_studio_v1__";
export const STAR_BAR_RECORD_ID = "sbar_isolated_registry_v1";
export const STAR_BAR_LOCAL_STORAGE_KEY = "room_isolated_star_bar_v1";
export const STAR_BAR_UPDATE_EVENT = "room-star-bar-config-updated";
export const ACTIVE_STAR_SLOT_STORAGE_KEY = "room_active_star_slot_v1";

export interface StarSpeedTiming {
  morphMs: number;
  ringMs: number;
  shockMs: number;
  settleMs: number;
  labelAr: string;
  labelEn: string;
  hintAr: string;
  hintEn: string;
}

export const STAR_EFFECT_SPEED_MAP: Record<EffectSpeedTier, StarSpeedTiming> = {
  fast: {
    morphMs: 250,
    ringMs: 280,
    shockMs: 310,
    settleMs: 330,
    labelAr: "سريع (خاطف)",
    labelEn: "Fast",
    hintAr: "260ms — استجابة فورية وخفيفة",
    hintEn: "260ms crisp snap",
  },
  normal: {
    morphMs: 420,
    ringMs: 460,
    shockMs: 480,
    settleMs: 520,
    labelAr: "متوسط (قياسي)",
    labelEn: "Normal",
    hintAr: "420ms — الإيقاع المتوازن",
    hintEn: "420ms balanced signature",
  },
  slow: {
    morphMs: 680,
    ringMs: 740,
    shockMs: 780,
    settleMs: 820,
    labelAr: "بطيء (ناعم)",
    labelEn: "Slow",
    hintAr: "680ms — تفتّح هادئ وسينمائي",
    hintEn: "680ms cinematic bloom",
  },
};

export interface WaveTransitionTiming {
  durationMs: number;
  swapAtT: number;
  labelAr: string;
  labelEn: string;
  hintAr: string;
  hintEn: string;
}

export const WAVE_TRANSITION_SPEED_MAP: Record<EffectSpeedTier, WaveTransitionTiming> = {
  fast: {
    durationMs: 620,
    swapAtT: 0.35,
    labelAr: "سريع (خفيف جداً)",
    labelEn: "Fast",
    hintAr: "620ms — عبور خاطف بدون تأخير",
    hintEn: "620ms ultra-snappy sweep",
  },
  normal: {
    durationMs: 880,
    swapAtT: 0.36,
    labelAr: "متوسط (متوازن)",
    labelEn: "Normal",
    hintAr: "880ms — موجة واضحة وسلسة",
    hintEn: "880ms balanced wave",
  },
  slow: {
    durationMs: 1240,
    swapAtT: 0.36,
    labelAr: "بطيء (سينمائي)",
    labelEn: "Slow",
    hintAr: "1240ms — موجة ممتدة وبريق هادئ",
    hintEn: "1240ms dramatic flow",
  },
};

export interface WaveLightnessSpec {
  grayDesktop: number;
  grayMobile: number;
  whiteDesktop: number;
  whiteMobile: number;
  sparkles: number;
  maxDpr: number;
  veilPeak: number;
  grayAlphaMin: number;
  grayAlphaSpan: number;
  ribbonMinW: number;
  ribbonSpanW: number;
  labelAr: string;
  labelEn: string;
  hintAr: string;
  hintEn: string;
}

export const WAVE_LIGHTNESS_MAP: Record<WaveLightnessTier, WaveLightnessSpec> = {
  feather: {
    grayDesktop: 34,
    grayMobile: 18,
    whiteDesktop: 38,
    whiteMobile: 20,
    sparkles: 10,
    maxDpr: 1,
    veilPeak: 0.48,
    grayAlphaMin: 0.22,
    grayAlphaSpan: 0.28,
    ribbonMinW: 6,
    ribbonSpanW: 16,
    labelAr: "خفيف جداً (Ultra-Light)",
    labelEn: "Ultra-Light",
    hintAr: "أقل حمل على المعالج — مثالي للموبايلات الضعيفة",
    hintEn: "Lowest GPU draw & 1x DPR",
  },
  balanced: {
    grayDesktop: 56,
    grayMobile: 30,
    whiteDesktop: 64,
    whiteMobile: 34,
    sparkles: 16,
    maxDpr: 1.25,
    veilPeak: 0.56,
    grayAlphaMin: 0.24,
    grayAlphaSpan: 0.34,
    ribbonMinW: 5,
    ribbonSpanW: 18,
    labelAr: "متوازن وسلس (موصى به)",
    labelEn: "Balanced (Recommended)",
    hintAr: "توازن ممتاز بين نعومة 60fps وكثافة الموجة",
    hintEn: "Silky 60fps wave fidelity",
  },
  rich: {
    grayDesktop: 105,
    grayMobile: 54,
    whiteDesktop: 118,
    whiteMobile: 62,
    sparkles: 26,
    maxDpr: 1.25,
    veilPeak: 0.68,
    grayAlphaMin: 0.26,
    grayAlphaSpan: 0.38,
    ribbonMinW: 4,
    ribbonSpanW: 16,
    labelAr: "كثيف (غني)",
    labelEn: "Rich",
    hintAr: "خطوط وموجات أكتر مع Sprite Cache بدون تقطيع",
    hintEn: "Denser silk threads with zero-blur sprite cache",
  },
};

export const STAR_BAR_COLOR_PRESETS: ReadonlyArray<{
  id: string;
  labelAr: string;
  labelEn: string;
  slotColors: { s1: string; s2: string; c: string; s4: string; s5: string };
  unifiedHex: string;
}> = [
  {
    id: "room-universes",
    labelAr: "ألوان العوالم الأصلية",
    labelEn: "ROOM Worlds",
    slotColors: { s1: "#c94b99", s2: "#d92323", c: "#8b6eff", s4: "#6366f1", s5: "#eab308" },
    unifiedHex: "#8b6eff",
  },
  {
    id: "royal-nebula",
    labelAr: "نيبولا ملكي (بنفسجي-سماوي)",
    labelEn: "Royal Nebula",
    slotColors: { s1: "#7c5cff", s2: "#38bdf8", c: "#a855f7", s4: "#ec4899", s5: "#6366f1" },
    unifiedHex: "#8b6eff",
  },
  {
    id: "celestial-gold",
    labelAr: "ذهبي وفضي سماوي",
    labelEn: "Celestial Gold",
    slotColors: { s1: "#f59e0b", s2: "#fde047", c: "#eab308", s4: "#f97316", s5: "#cbd5e1" },
    unifiedHex: "#eab308",
  },
  {
    id: "cryo-cyber",
    labelAr: "أزرق جليدي & نيون",
    labelEn: "Cryo Cyber",
    slotColors: { s1: "#06b6d4", s2: "#3b82f6", c: "#4dd9e8", s4: "#818cf8", s5: "#10b981" },
    unifiedHex: "#4dd9e8",
  },
  {
    id: "crimson-eclipse",
    labelAr: "قرمزي & كسوف",
    labelEn: "Crimson Eclipse",
    slotColors: { s1: "#ef4444", s2: "#f43f5e", c: "#ec4899", s4: "#c026d3", s5: "#f59e0b" },
    unifiedHex: "#ec4899",
  },
  {
    id: "pure-silver",
    labelAr: "فضي بلوري موحّد",
    labelEn: "Pure Silver",
    slotColors: { s1: "#e2e8f0", s2: "#cbd5e1", c: "#f8fafc", s4: "#94a3b8", s5: "#e2e8f0" },
    unifiedHex: "#cbd5e1",
  },
];

export function buildDefaultStarBarConfig(): StarBarConfig {
  return {
    schemaVersion: 1,
    updatedAt: "2026-11-29T00:00:00.000Z",
    colorMode: "per-star",
    unifiedAccentHex: "#8b6eff",
    slotColors: {
      s1: "#c94b99",
      s2: "#d92323",
      c: "#8b6eff",
      s4: "#6366f1",
      s5: "#eab308",
    },
    edgeWhiteBlend: 0.54,
    innerVoidTopHex: "#090714",
    innerVoidBottomHex: "#130f26",
    innerGlowOpacity: 0.34,
    ringColorTintOpacity: 0.35,
    baseLinesHex: "#ffffff",
    trackDashTintEnabled: true,
    glitterDensity: "medium",
    starEffectSpeed: "normal",
    transitionEnabled: true,
    transitionSpeed: "normal",
    transitionLightness: "balanced",
    transitionPalette: "universe-tint",
  };
}

export function normalizeHex(hex: string | undefined | null, fallback = "#8b6eff"): string {
  if (!hex) return fallback;
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    const [, a, b, c] = clean;
    return `#${a}${a}${b}${b}${c}${c}`;
  }
  return fallback;
}

export function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return [
    Number.isFinite(r) ? r : 139,
    Number.isFinite(g) ? g : 110,
    Number.isFinite(b) ? b : 255,
  ];
}

export function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function blendWithWhite(hex: string, whiteRatio: number): string {
  const [r, g, b] = parseHexRgb(hex);
  const ratio = Math.min(1, Math.max(0, whiteRatio));
  const nr = Math.round(r + (248 - r) * ratio);
  const ng = Math.round(g + (250 - g) * ratio);
  const nb = Math.round(b + (255 - b) * ratio);
  return `rgb(${nr}, ${ng}, ${nb})`;
}

export function resolveSlotAccentHex(
  config: StarBarConfig,
  slot: StarSlotKey,
  nodeAccentHex?: string | null
): string {
  if (config.colorMode === "unified") {
    return normalizeHex(config.unifiedAccentHex, "#8b6eff");
  }
  const slotColor = config.slotColors[slot];
  return normalizeHex(slotColor ?? nodeAccentHex, "#8b6eff");
}
