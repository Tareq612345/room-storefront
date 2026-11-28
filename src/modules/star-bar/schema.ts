/**
 * @file src/modules/star-bar/schema.ts
 * @purpose Zod contracts and TypeScript types for the Isolated 5-Star Horizon Bar & Wave Page Transition Studio (/admin/star-bar/).
 */

import { z } from "zod";

export const StarColorModeSchema = z.enum(["per-star", "unified"]);
export type StarColorMode = z.infer<typeof StarColorModeSchema>;

export const EffectSpeedTierSchema = z.enum(["slow", "normal", "fast"]);
export type EffectSpeedTier = z.infer<typeof EffectSpeedTierSchema>;

export const WaveLightnessSchema = z.enum(["feather", "balanced", "rich"]);
export type WaveLightnessTier = z.infer<typeof WaveLightnessSchema>;

export const WavePaletteModeSchema = z.enum(["universe-tint", "silver-mist"]);
export type WavePaletteMode = z.infer<typeof WavePaletteModeSchema>;

export const GlitterDensitySchema = z.enum(["medium", "rich"]);
export type GlitterDensity = z.infer<typeof GlitterDensitySchema>;

export const StarSlotColorsSchema = z.object({
  s1: z.string().min(4).default("#d92323"),
  s2: z.string().min(4).default("#6366f1"),
  c: z.string().min(4).default("#8b6eff"),
  s4: z.string().min(4).default("#c94b99"),
  s5: z.string().min(4).default("#eab308"),
});
export type StarSlotColors = z.infer<typeof StarSlotColorsSchema>;

export const StarBarConfigSchema = z.object({
  schemaVersion: z.literal(1),
  updatedAt: z.string(),

  // Color Strategy
  colorMode: StarColorModeSchema.default("per-star"),
  unifiedAccentHex: z.string().min(4).default("#8b6eff"),
  slotColors: StarSlotColorsSchema.default({
    s1: "#d92323",
    s2: "#6366f1",
    c: "#8b6eff",
    s4: "#c94b99",
    s5: "#eab308",
  }),

  // Morphed Star Border, Cosmic Fill & Silver Ring Look
  edgeWhiteBlend: z.number().min(0.15).max(0.85).default(0.54),
  innerVoidTopHex: z.string().min(4).default("#090714"),
  innerVoidBottomHex: z.string().min(4).default("#130f26"),
  innerGlowOpacity: z.number().min(0).max(0.75).default(0.34),
  ringColorTintOpacity: z.number().min(0).max(0.8).default(0.35),
  baseLinesHex: z.string().min(4).default("#ffffff"),
  trackDashTintEnabled: z.boolean().default(true),
  glitterDensity: GlitterDensitySchema.default("medium"),

  // Speeds (3 tiers for each of the two effects)
  starEffectSpeed: EffectSpeedTierSchema.default("normal"),

  transitionEnabled: z.boolean().default(true),
  transitionSpeed: EffectSpeedTierSchema.default("normal"),
  transitionLightness: WaveLightnessSchema.default("balanced"),
  transitionPalette: WavePaletteModeSchema.default("universe-tint"),
});

export type StarBarConfig = z.infer<typeof StarBarConfigSchema>;
