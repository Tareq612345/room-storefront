/**
 * @file src/modules/star-bar/index.ts
 * @purpose Public API for @modules/star-bar (5-star morphed bar, 3-speed wave transition overlay, and /admin/star-bar/ studio).
 */

export {
  StarBarConfigSchema,
  type EffectSpeedTier,
  type StarBarConfig,
  type StarColorMode,
  type WaveLightnessTier,
  type WavePaletteMode,
} from "./schema";
export {
  ACTIVE_STAR_SLOT_STORAGE_KEY,
  STAR_BAR_COLOR_PRESETS,
  STAR_BAR_LOCAL_STORAGE_KEY,
  STAR_BAR_PAGE_KEY,
  STAR_BAR_RECORD_ID,
  STAR_BAR_UPDATE_EVENT,
  STAR_EFFECT_SPEED_MAP,
  WAVE_LIGHTNESS_MAP,
  WAVE_TRANSITION_SPEED_MAP,
  blendWithWhite,
  buildDefaultStarBarConfig,
  hexToRgba,
  normalizeHex,
  parseHexRgb,
  resolveSlotAccentHex,
  type WaveLightnessSpec,
} from "./helpers";
export {
  cacheStarBarConfigLocally,
  fetchResolvedStarBarSnapshot,
  getCachedStarBarConfig,
  saveIsolatedStarBarConfig,
} from "./client-api";
export {
  MorphingStarBarView,
  StarBarDashTrack,
  StarBarUniverseGlyph,
  type StarHeaderNode,
} from "./components/MorphingStarBarSvg";
export {
  WaveTransitionCanvas,
  WaveTransitionProvider,
  useWaveTransition,
} from "./components/WaveTransitionOverlay";
export { StarBarStudioClient } from "./components/StarBarStudioClient";
