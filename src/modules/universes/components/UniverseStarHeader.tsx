/**
 * @file src/modules/universes/components/UniverseStarHeader.tsx
 * @purpose Primary RM 5-Star Horizon Header synced with Universe Data Manager (@modules/universe-organizer) & Star Bar Studio (@modules/star-bar):
 *   - Renders the sculpted Morphed Star Border + 4 Protrusions + Cosmic Interior + Always-Silver Astrolabe Ring
 *   - Supports custom per-star / unified colors, side horizon dash-track tinting, 3 speeds, & lightweight full-screen wave navigation.
 */

"use client";

import {
  MorphingStarBarView,
  resolveSlotAccentHex,
  useWaveTransition,
  type StarHeaderNode,
} from "@modules/star-bar";
import {
  fetchResolvedUniversesForStorefront,
  getCachedOrganizerUniverses,
  getUniverseHref,
} from "@modules/universe-organizer";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { UniverseDTO } from "../schema";
import type { StarSlotKey } from "./raVectorData";

interface UniverseStarHeaderProps {
  universes: UniverseDTO[];
  activeSlug?: string;
  customNodes?: Array<{
    id: string;
    slug: string;
    name: string;
    iconPngUrl: string | null;
    accentColor?: string | null;
  }>;
  disableRemoteSync?: boolean;
  isHome?: boolean;
  previewOnly?: boolean;
}

export function UniverseStarHeader({
  universes,
  activeSlug,
  customNodes,
  disableRemoteSync = false,
  isHome = false,
  previewOnly = false,
}: UniverseStarHeaderProps) {
  const router = useRouter();
  const { config, activeSlotHint, triggerNavigation, setActiveSlotHint } =
    useWaveTransition();

  const [nodes, setNodes] = useState<StarHeaderNode[]>(() => {
    if (customNodes) {
      return customNodes.map((n) => ({
        id: n.id,
        slug: n.slug,
        name: n.name,
        iconPngUrl: n.iconPngUrl,
        accentColor: n.accentColor ?? null,
      }));
    }
    return universes.map((u) => ({
      id: u.id,
      slug: u.slug,
      name: u.name,
      iconPngUrl: null,
      accentColor: u.accentColor ?? null,
    }));
  });

  const [previewSlot, setPreviewSlot] = useState<StarSlotKey>("c");
  const [optimisticSlot, setOptimisticSlot] = useState<StarSlotKey | null>(null);
  const [playNonce, setPlayNonce] = useState<number>(0);

  // Reset optimistic slot when route changes
  useEffect(() => {
    setOptimisticSlot(null);
  }, [activeSlug, isHome]);

  useEffect(() => {
    const cached = getCachedOrganizerUniverses();

    if (disableRemoteSync) {
      if (customNodes) {
        setNodes(
          customNodes.map((n) => {
            const matchCached = cached?.find((u) => u.slug === n.slug);
            return {
              id: n.id,
              slug: n.slug,
              name: n.name,
              iconPngUrl: n.iconPngUrl,
              accentColor: n.accentColor ?? matchCached?.accentColor ?? null,
            };
          })
        );
      } else {
        setNodes(
          universes.map((u) => ({
            id: u.id,
            slug: u.slug,
            name: u.name,
            iconPngUrl: null,
            accentColor: u.accentColor ?? null,
          }))
        );
      }
      return;
    }

    if (cached && cached.length > 0) {
      setNodes(
        cached.map((u) => ({
          id: u.id,
          slug: u.slug,
          name: u.name,
          iconPngUrl: u.iconPngUrl,
          accentColor: u.accentColor,
        }))
      );
    }

    let active = true;
    (async () => {
      try {
        const resolved = await fetchResolvedUniversesForStorefront();
        if (!active) return;
        setNodes(
          resolved.map((u) => ({
            id: u.id,
            slug: u.slug,
            name: u.name,
            iconPngUrl: u.iconPngUrl,
            accentColor: u.accentColor,
          }))
        );
      } catch {
        // Keep cached/fallback nodes
      }
    })();
    return () => {
      active = false;
    };
  }, [disableRemoteSync, customNodes, universes]);

  const slotNodes = useMemo<
    Record<Exclude<StarSlotKey, "c">, StarHeaderNode | null>
  >(() => {
    if (nodes.length >= 4) {
      return {
        s1: nodes[0] ?? null,
        s2: nodes[1] ?? null,
        s4: nodes[2] ?? null,
        s5: nodes[3] ?? null,
      };
    }
    if (nodes.length === 3) {
      return {
        s1: nodes[2] ?? null,
        s2: nodes[0] ?? null,
        s4: nodes[1] ?? null,
        s5: nodes[2] ?? null,
      };
    }
    if (nodes.length === 2) {
      return {
        s1: nodes[0] ?? null,
        s2: nodes[1] ?? null,
        s4: nodes[1] ?? null,
        s5: nodes[0] ?? null,
      };
    }
    if (nodes.length === 1) {
      return {
        s1: nodes[0] ?? null,
        s2: nodes[0] ?? null,
        s4: nodes[0] ?? null,
        s5: nodes[0] ?? null,
      };
    }
    return { s1: null, s2: null, s4: null, s5: null };
  }, [nodes]);

  const routeActiveSlot = useMemo<StarSlotKey | null>(() => {
    if (isHome) return "c";
    if (!activeSlug) return null;
    const flankingKeys: Array<Exclude<StarSlotKey, "c">> = [
      "s1",
      "s2",
      "s4",
      "s5",
    ];
    const matching = flankingKeys.filter(
      (k) => slotNodes[k]?.slug === activeSlug
    );
    if (matching.length === 0) return null;
    if (
      activeSlotHint &&
      activeSlotHint !== "c" &&
      matching.includes(activeSlotHint)
    ) {
      return activeSlotHint;
    }
    return matching[0] ?? null;
  }, [isHome, activeSlug, slotNodes, activeSlotHint]);

  const activeSlot = previewOnly
    ? previewSlot
    : (optimisticSlot ?? routeActiveSlot);

  const getHrefForSlot = useCallback(
    (slot: StarSlotKey): string | null => {
      if (previewOnly) return null;
      if (slot === "c") return "/";
      const node = slotNodes[slot];
      return node ? getUniverseHref(node.slug) : null;
    },
    [previewOnly, slotNodes]
  );

  const handleHoverSlot = useCallback(
    (slot: StarSlotKey) => {
      const href = getHrefForSlot(slot);
      if (href) {
        router.prefetch(href);
      }
    },
    [getHrefForSlot, router]
  );

  const handleTriggerSlot = useCallback(
    (slot: StarSlotKey, accentHex: string) => {
      if (previewOnly) {
        setPreviewSlot(slot);
        setPlayNonce((n) => n + 1);
        return;
      }

      setOptimisticSlot(slot);
      setPlayNonce((n) => n + 1);

      if (slot === "c") {
        if (isHome) {
          setActiveSlotHint("c");
          return;
        }
        const resolvedAccent = resolveSlotAccentHex(config, "c");
        triggerNavigation({
          href: "/",
          targetSlot: "c",
          accentHex: resolvedAccent,
        });
        return;
      }

      const node = slotNodes[slot];
      if (!node) return;
      const href = getUniverseHref(node.slug);

      if (!isHome && activeSlug === node.slug) {
        setActiveSlotHint(slot);
        return;
      }

      triggerNavigation({
        href,
        targetSlot: slot,
        accentHex,
      });
    },
    [
      previewOnly,
      isHome,
      activeSlug,
      slotNodes,
      config,
      triggerNavigation,
      setActiveSlotHint,
    ]
  );

  return (
    <section
      aria-label="ROOM Universes Navigation"
      className="relative w-full overflow-hidden pt-10 pb-3 sm:pt-7 sm:pb-5"
    >
      <MorphingStarBarView
        config={config}
        slotNodes={slotNodes}
        activeSlot={activeSlot}
        playNonce={playNonce}
        onTriggerSlot={handleTriggerSlot}
        onHoverSlot={handleHoverSlot}
        getHrefForSlot={previewOnly ? undefined : getHrefForSlot}
      />
    </section>
  );
}
