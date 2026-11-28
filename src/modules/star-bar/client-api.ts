/**
 * @file src/modules/star-bar/client-api.ts
 * @purpose Isolated client API for reading and saving Star Bar + Wave Page Transition configuration via Supabase page_sections[__isolated_star_bar_studio_v1__] + localStorage instant cache.
 */

import { sbInsert, sbPatch, sbSelect } from "@shared/db/supabase-rest";
import {
  STAR_BAR_LOCAL_STORAGE_KEY,
  STAR_BAR_PAGE_KEY,
  STAR_BAR_RECORD_ID,
  STAR_BAR_UPDATE_EVENT,
  buildDefaultStarBarConfig,
} from "./helpers";
import { StarBarConfigSchema, type StarBarConfig } from "./schema";

export function cacheStarBarConfigLocally(config: StarBarConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STAR_BAR_LOCAL_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedStarBarConfig(): StarBarConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STAR_BAR_LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = StarBarConfigSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function notifyStarBarConfigUpdated(config: StarBarConfig): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<StarBarConfig>(STAR_BAR_UPDATE_EVENT, { detail: config })
  );
}

export async function fetchResolvedStarBarSnapshot(): Promise<{
  storeId: string;
  config: StarBarConfig;
  recordExistsInDb: boolean;
}> {
  const [sbStores, sbRows] = await Promise.all([
    sbSelect<{ id: string }>("store_configs", "select=id&slug=eq.room-egypt").catch(
      () => []
    ),
    sbSelect<{ id: string; config: unknown }>(
      "page_sections",
      `select=id,config&pageKey=eq.${encodeURIComponent(STAR_BAR_PAGE_KEY)}`
    ).catch(() => []),
  ]);

  const storeId = sbStores[0]?.id ?? "store_room_egypt";
  const row = sbRows[0];
  if (row) {
    const parsed = StarBarConfigSchema.safeParse(row.config);
    if (parsed.success) {
      cacheStarBarConfigLocally(parsed.data);
      return {
        storeId,
        config: parsed.data,
        recordExistsInDb: true,
      };
    }
  }

  const cached = getCachedStarBarConfig();
  if (cached) {
    return {
      storeId,
      config: cached,
      recordExistsInDb: false,
    };
  }

  const fallback = buildDefaultStarBarConfig();
  return {
    storeId,
    config: fallback,
    recordExistsInDb: false,
  };
}

export async function saveIsolatedStarBarConfig(params: {
  storeId: string;
  config: StarBarConfig;
}): Promise<boolean> {
  const validated = StarBarConfigSchema.parse({
    ...params.config,
    updatedAt: new Date().toISOString(),
  });
  cacheStarBarConfigLocally(validated);
  notifyStarBarConfigUpdated(validated);

  const patched = await sbPatch<{ id: string }>(
    "page_sections",
    `pageKey=eq.${encodeURIComponent(STAR_BAR_PAGE_KEY)}`,
    {
      config: validated,
      isVisible: false,
      updatedAt: validated.updatedAt,
    }
  );
  if (patched.length > 0) {
    return true;
  }

  await sbInsert("page_sections", {
    id: STAR_BAR_RECORD_ID,
    storeId: params.storeId,
    pageKey: STAR_BAR_PAGE_KEY,
    type: "HERO_SLIDER",
    title: "Isolated Star Bar & Wave Transition Studio",
    subtitle: "5-Star Morphed Bar Colors, 3 Speeds & Lightweight Wave Transition",
    sortOrder: 9991,
    isVisible: false,
    config: validated,
    updatedAt: validated.updatedAt,
  });
  return true;
}
