/**
 * @file src/modules/universes/components/UniverseStarHeader.tsx
 * @purpose Primary RM 5-star horizon header built pixel-accurately from RA.ai vector coordinates and synced with Universe Data Manager.
 */

"use client";

import {
  fetchResolvedUniversesForStorefront,
  getCachedOrganizerUniverses,
  getUniverseHref,
} from "@modules/universe-organizer";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { UniverseDTO } from "../schema";
import {
  RA_CENTER_INTERLOCK_DASHES,
  RA_CENTER_VIEWBOX,
  RA_GLYPHS,
  RA_LEFT_TRACK_DASHES,
  RA_LEFT_TRACK_VIEWBOX,
  RA_RIGHT_TRACK_DASHES,
  RA_RIGHT_TRACK_VIEWBOX,
  RA_STAR_PATHS,
  type DashSegment,
} from "./raVectorData";

interface UniverseStarHeaderProps {
  universes: UniverseDTO[];
  activeSlug?: string;
  customNodes?: Array<{
    id: string;
    slug: string;
    name: string;
    iconPngUrl: string | null;
  }>;
  disableRemoteSync?: boolean;
}

interface HeaderNode {
  id: string;
  slug: string;
  name: string;
  iconPngUrl: string | null;
}

function CyberDashTrack({
  side,
  viewBox,
  segments,
}: {
  side: "left" | "right";
  viewBox: string;
  segments: readonly DashSegment[];
}) {
  const gradId = `ra-fade-${side}`;
  const maskId = `ra-mask-${side}`;
  const maskX = side === "left" ? 0 : 950;
  const maskWidth = side === "left" ? 420 : 419.872;

  return (
    <div className="relative h-full flex-1 min-w-0 select-none" aria-hidden="true">
      <svg
        viewBox={viewBox}
        preserveAspectRatio="none"
        className="block h-full w-full"
        fill="none"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1={side === "left" ? "0%" : "100%"}
            y1="0%"
            x2={side === "left" ? "100%" : "0%"}
            y2="0%"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.35" />
            <stop offset="8%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id={maskId}>
            <rect
              x={maskX}
              y="70"
              width={maskWidth}
              height="215"
              fill={`url(#${gradId})`}
            />
          </mask>
        </defs>

        <g mask={`url(#${maskId})`}>
          {segments.map(([x1, x2, y], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke="#ffffff"
              strokeWidth="1.2"
              strokeLinecap="butt"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

function UniverseGlyph({
  slug,
  iconPngUrl,
  isActive = false,
}: {
  slug: string;
  iconPngUrl: string | null;
  isActive?: boolean;
}) {
  const stateClass = isActive
    ? "drop-shadow-[0_0_10px_rgba(255,255,255,0.85)] scale-110 opacity-100"
    : "opacity-95 group-hover:opacity-100 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.55)]";

  const sizeClass =
    "h-4 w-4 min-[480px]:h-5 min-[480px]:w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 lg:h-8 lg:w-8 xl:h-9 xl:w-9 transition-all duration-300";

  if (iconPngUrl) {
    return (
      <img
        src={iconPngUrl}
        alt=""
        className={`${sizeClass} object-contain ${stateClass}`}
      />
    );
  }
  if (slug === "cars") {
    return (
      <svg
        viewBox="0 0 24 24"
        className={`${sizeClass} text-white ${stateClass}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M5 14l1.5-4.5A2 2 0 0 1 8.4 8h7.2a2 2 0 0 1 1.9 1.5L19 14" />
        <rect x="3" y="14" width="18" height="4" rx="1.5" />
        <circle cx="7" cy="18" r="1.5" fill="currentColor" />
        <circle cx="17" cy="18" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (slug === "gaming") {
    return (
      <svg
        viewBox="0 0 24 24"
        className={`${sizeClass} text-white ${stateClass}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M6 11h4M8 9v4M15.5 11.5h.01M17.5 10.5h.01" strokeLinecap="round" />
        <path d="M4.5 16.5L6 9.5A3 3 0 0 1 8.9 7h6.2A3 3 0 0 1 18 9.5l1.5 7a2 2 0 0 1-3.3 1.7L14 16h-4l-2.2 2.2a2 2 0 0 1-3.3-1.7Z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${sizeClass} text-white ${stateClass}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16M4 12h16M7 7.5c3 1.5 7 1.5 10 0M7 16.5c3-1.5 7-1.5 10 0" />
    </svg>
  );
}

export function UniverseStarHeader({
  universes,
  activeSlug,
  customNodes,
  disableRemoteSync = false,
}: UniverseStarHeaderProps) {
  const [nodes, setNodes] = useState<HeaderNode[]>(() =>
    customNodes
      ? customNodes
      : universes.map((u) => ({
          id: u.id,
          slug: u.slug,
          name: u.name,
          iconPngUrl: null,
        }))
  );

  useEffect(() => {
    if (disableRemoteSync) {
      if (customNodes) {
        setNodes(customNodes);
      } else {
        setNodes(
          universes.map((u) => ({
            id: u.id,
            slug: u.slug,
            name: u.name,
            iconPngUrl: null,
          }))
        );
      }
      return;
    }

    const cached = getCachedOrganizerUniverses();
    if (cached && cached.length > 0) {
      setNodes(
        cached.map((u) => ({
          id: u.id,
          slug: u.slug,
          name: u.name,
          iconPngUrl: u.iconPngUrl,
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

  const slotNodes: Array<HeaderNode | null> =
    nodes.length >= 4
      ? [nodes[0] ?? null, nodes[1] ?? null, nodes[2] ?? null, nodes[3] ?? null]
      : nodes.length === 3
        ? [nodes[2] ?? null, nodes[0] ?? null, nodes[1] ?? null, nodes[2] ?? null]
        : nodes.length === 2
          ? [nodes[0] ?? null, nodes[1] ?? null, nodes[1] ?? null, nodes[0] ?? null]
          : nodes.length === 1
            ? [nodes[0] ?? null, nodes[0] ?? null, nodes[0] ?? null, nodes[0] ?? null]
            : [null, null, null, null];

  // Exact RA.ai vertical star-needle horizontal centers inside viewBox="420 70 530 215":
  // S1 needle x=473.74 (10.14%), S2 needle x=561.31 (26.66%), S4 needle x=808.56 (73.31%), S5 needle x=896.13 (89.84%)
  const flankingSlots = [
    { key: "s1", leftPct: "10.14%", node: slotNodes[0] ?? null },
    { key: "s2", leftPct: "26.66%", node: slotNodes[1] ?? null },
    { key: "s4", leftPct: "73.31%", node: slotNodes[2] ?? null },
    { key: "s5", leftPct: "89.84%", node: slotNodes[3] ?? null },
  ];

  return (
    <section
      aria-label="ROOM Universes Navigation"
      className="relative w-full overflow-hidden pt-10 pb-3 sm:pt-7 sm:pb-5"
    >
      <div className="flex h-[112px] min-[480px]:h-[142px] sm:h-[176px] md:h-[214px] lg:h-[246px] xl:h-[268px] w-full items-center justify-center">
        <CyberDashTrack
          side="left"
          viewBox={RA_LEFT_TRACK_VIEWBOX}
          segments={RA_LEFT_TRACK_DASHES}
        />

        {/* Exact RA.ai 5-Star Constellation + Concentric Inner Star + Adobe Arabic R/M Vector Outlines */}
        <div className="relative h-full aspect-[530/215] shrink-0 select-none">
          <svg
            viewBox={RA_CENTER_VIEWBOX}
            className="block h-full w-full pointer-events-none"
            fill="none"
            aria-hidden="true"
          >
            {/* Outer-left & outer-right open-mouthed stroked stars from RA.ai */}
            <path
              d={RA_STAR_PATHS.outerLeftStroke}
              stroke="#ffffff"
              strokeWidth="1.2"
              strokeLinecap="butt"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={RA_STAR_PATHS.outerRightStroke}
              stroke="#ffffff"
              strokeWidth="1.2"
              strokeLinecap="butt"
              vectorEffect="non-scaling-stroke"
            />

            {/* Filled hollow stars (inner flanking + giant center + concentric nested center) */}
            <path
              d={RA_STAR_PATHS.innerLeft}
              fill="#ffffff"
              fillRule="evenodd"
            />
            <path
              d={RA_STAR_PATHS.centerOuter}
              fill="#ffffff"
              fillRule="evenodd"
            />
            <path
              d={RA_STAR_PATHS.centerInner}
              fill="#ffffff"
              fillRule="evenodd"
            />
            <path
              d={RA_STAR_PATHS.innerRight}
              fill="#ffffff"
              fillRule="evenodd"
            />

            {/* Interlocking horizontal speed-dashes inside S1/S5 mouths */}
            {RA_CENTER_INTERLOCK_DASHES.map(([x1, x2, y], idx) => (
              <line
                key={idx}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke="#ffffff"
                strokeWidth="1.2"
                strokeLinecap="butt"
                vectorEffect="non-scaling-stroke"
              />
            ))}

            {/* Exact CFF vector outlines of R and M from Adobe Arabic Regular in RA.ai */}
            <path d={RA_GLYPHS.R} fill="#ffffff" fillRule="evenodd" />
            <path d={RA_GLYPHS.M} fill="#ffffff" fillRule="evenodd" />
          </svg>

          {/* Center Star Home Hitbox */}
          <Link
            href="/"
            aria-label="ROOM Home"
            className="absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
          />

          {/* 4 Flanking Universe Icon Nodes Centered in Exact Star Coordinates */}
          {flankingSlots.map((slot) => {
            if (!slot.node) {
              return null;
            }
            const isActive = activeSlug === slot.node.slug;
            return (
              <Link
                key={slot.key}
                href={getUniverseHref(slot.node.slug)}
                title={slot.node.name}
                aria-label={slot.node.name}
                style={{ left: slot.leftPct }}
                className="group absolute top-1/2 z-10 flex h-10 w-10 sm:h-12 sm:w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
              >
                <UniverseGlyph
                  slug={slot.node.slug}
                  iconPngUrl={slot.node.iconPngUrl}
                  isActive={isActive}
                />
              </Link>
            );
          })}
        </div>

        <CyberDashTrack
          side="right"
          viewBox={RA_RIGHT_TRACK_VIEWBOX}
          segments={RA_RIGHT_TRACK_DASHES}
        />
      </div>
    </section>
  );
}
