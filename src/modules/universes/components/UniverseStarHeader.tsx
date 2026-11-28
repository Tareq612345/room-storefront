/**
 * @file src/modules/universes/components/UniverseStarHeader.tsx
 * @purpose Primary RM 4-point star header synced live with the isolated Universe Data Manager (@modules/universe-organizer).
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

function buildTaperedFourPointStarPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  bOut = 0.34,
  bIn = 0.275
): string {
  const outer = [
    `M ${cx} ${cy - ry}`,
    `C ${cx} ${cy - bOut * ry}, ${cx + bOut * rx} ${cy}, ${cx + rx} ${cy}`,
    `C ${cx + bOut * rx} ${cy}, ${cx} ${cy + bOut * ry}, ${cx} ${cy + ry}`,
    `C ${cx} ${cy + bOut * ry}, ${cx - bOut * rx} ${cy}, ${cx - rx} ${cy}`,
    `C ${cx - bOut * rx} ${cy}, ${cx} ${cy - bOut * ry}, ${cx} ${cy - ry}`,
    "Z",
  ].join(" ");

  const inner = [
    `M ${cx} ${cy - ry}`,
    `C ${cx} ${cy - bIn * ry}, ${cx - bIn * rx} ${cy}, ${cx - rx} ${cy}`,
    `C ${cx - bIn * rx} ${cy}, ${cx} ${cy + bIn * ry}, ${cx} ${cy + ry}`,
    `C ${cx} ${cy + bIn * ry}, ${cx + bIn * rx} ${cy}, ${cx + rx} ${cy}`,
    `C ${cx + bIn * rx} ${cy}, ${cx} ${cy - bIn * ry}, ${cx} ${cy - ry}`,
    "Z",
  ].join(" ");

  return `${outer} ${inner}`;
}

// 5-row staggered speed-dash segments in a 0..300 x 0..200 coordinate system (centerline y = 100).
// Left track flows from x=0 (screen left edge) directly into S1's left tip at x=300.
const TRACK_ROWS: Array<{
  y: number;
  width: number;
  opacity: number;
  segments: ReadonlyArray<readonly [number, number]>;
}> = [
  {
    y: 86,
    width: 0.9,
    opacity: 0.72,
    segments: [
      [14, 17],
      [28, 36],
      [48, 52],
      [64, 79],
      [90, 95],
      [106, 128],
      [139, 145],
      [158, 176],
      [187, 193],
      [204, 224],
      [234, 244],
      [254, 274],
    ],
  },
  {
    y: 93,
    width: 1.0,
    opacity: 0.88,
    segments: [
      [6, 11],
      [20, 32],
      [42, 46],
      [56, 76],
      [86, 102],
      [112, 117],
      [127, 151],
      [161, 166],
      [176, 198],
      [208, 214],
      [224, 250],
      [260, 286],
    ],
  },
  {
    y: 100,
    width: 1.25,
    opacity: 1,
    segments: [
      [0, 6],
      [12, 24],
      [32, 37],
      [46, 68],
      [78, 84],
      [94, 122],
      [132, 138],
      [148, 180],
      [190, 197],
      [207, 242],
      [251, 258],
      [266, 300],
    ],
  },
  {
    y: 107,
    width: 1.0,
    opacity: 0.88,
    segments: [
      [8, 13],
      [23, 35],
      [45, 58],
      [68, 74],
      [84, 108],
      [118, 124],
      [134, 159],
      [169, 184],
      [194, 200],
      [210, 238],
      [248, 256],
      [264, 286],
    ],
  },
  {
    y: 114,
    width: 0.9,
    opacity: 0.72,
    segments: [
      [18, 22],
      [33, 43],
      [54, 59],
      [70, 88],
      [99, 104],
      [115, 134],
      [146, 152],
      [164, 185],
      [196, 202],
      [213, 232],
      [242, 251],
      [260, 274],
    ],
  },
];

function CyberDashTrack({ side }: { side: "left" | "right" }) {
  const gradId = side === "left" ? "rm-track-fade-left" : "rm-track-fade-right";
  const maskId = side === "left" ? "rm-track-mask-left" : "rm-track-mask-right";

  return (
    <div className="relative h-full flex-1 min-w-0 select-none" aria-hidden="true">
      <svg
        viewBox="0 0 300 200"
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
            <stop offset="0%" stopColor="white" stopOpacity="0.28" />
            <stop offset="10%" stopColor="white" stopOpacity="0.92" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id={maskId}>
            <rect x="0" y="0" width="300" height="200" fill={`url(#${gradId})`} />
          </mask>
        </defs>

        <g mask={`url(#${maskId})`}>
          {TRACK_ROWS.map((row) =>
            row.segments.map(([s, e], idx) => {
              const x1 = side === "left" ? s : 300 - e;
              const x2 = side === "left" ? e : 300 - s;
              return (
                <line
                  key={`${row.y}-${idx}`}
                  x1={x1}
                  y1={row.y}
                  x2={x2}
                  y2={row.y}
                  stroke="#ffffff"
                  strokeOpacity={row.opacity}
                  strokeWidth={row.width}
                  strokeLinecap="butt"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })
          )}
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
  const glowClass = isActive
    ? "drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] scale-110"
    : "opacity-95 group-hover:opacity-100 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.55)]";

  if (iconPngUrl) {
    return (
      <img
        src={iconPngUrl}
        alt=""
        className={`h-4 w-4 min-[480px]:h-5 min-[480px]:w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 lg:h-8 lg:w-8 object-contain transition-all duration-300 ${glowClass}`}
      />
    );
  }
  if (slug === "cars") {
    return (
      <svg
        viewBox="0 0 24 24"
        className={`h-4 w-4 min-[480px]:h-5 min-[480px]:w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 lg:h-8 lg:w-8 text-white transition-all duration-300 ${glowClass}`}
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
        className={`h-4 w-4 min-[480px]:h-5 min-[480px]:w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 lg:h-8 lg:w-8 text-white transition-all duration-300 ${glowClass}`}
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
      className={`h-4 w-4 min-[480px]:h-5 min-[480px]:w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 lg:h-8 lg:w-8 text-white transition-all duration-300 ${glowClass}`}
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

  const flankingSlots = [
    { key: "s1", leftPct: "10.4%", node: slotNodes[0] ?? null },
    { key: "s2", leftPct: "28.8%", node: slotNodes[1] ?? null },
    { key: "s4", leftPct: "71.2%", node: slotNodes[2] ?? null },
    { key: "s5", leftPct: "89.6%", node: slotNodes[3] ?? null },
  ];

  const outerLeftStar = buildTaperedFourPointStarPath(52, 100, 52, 58, 0.33, 0.26);
  const innerLeftStar = buildTaperedFourPointStarPath(144, 100, 55, 63, 0.33, 0.26);
  const centerOuterStar = buildTaperedFourPointStarPath(250, 100, 64, 95, 0.34, 0.27);
  const centerInnerStar = buildTaperedFourPointStarPath(250, 100, 28, 35, 0.31, 0.235);
  const innerRightStar = buildTaperedFourPointStarPath(356, 100, 55, 63, 0.33, 0.26);
  const outerRightStar = buildTaperedFourPointStarPath(448, 100, 52, 58, 0.33, 0.26);

  return (
    <section
      aria-label="ROOM Universes Navigation"
      className="relative w-full overflow-hidden pt-12 pb-4 sm:pt-8 sm:pb-6"
    >
      <div className="flex h-[96px] min-[480px]:h-[118px] sm:h-[144px] md:h-[172px] lg:h-[196px] w-full items-center justify-center">
        <CyberDashTrack side="left" />

        {/* Unified Edge-Linked 5-Star Constellation + Nested Inner Star + Serif R/M */}
        <div className="relative h-full aspect-[5/2] shrink-0 select-none">
          <svg
            viewBox="0 0 500 200"
            className="block h-full w-full pointer-events-none"
            fill="none"
            aria-hidden="true"
          >
            {/* 4 Flanking Stars + Center Outer & Concentric Inner Star */}
            <path d={outerLeftStar} fill="#ffffff" fillRule="evenodd" />
            <path d={innerLeftStar} fill="#ffffff" fillRule="evenodd" />
            <path d={centerOuterStar} fill="#ffffff" fillRule="evenodd" />
            <path d={centerInnerStar} fill="#ffffff" fillRule="evenodd" />
            <path d={innerRightStar} fill="#ffffff" fillRule="evenodd" />
            <path d={outerRightStar} fill="#ffffff" fillRule="evenodd" />

            {/* Crisp serif R (top-left outside center curve) & M (bottom-right outside center curve) */}
            <text
              x="190"
              y="66"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="35"
              fontWeight="500"
              style={{
                fontFamily: 'var(--font-cinzel), Georgia, "Times New Roman", serif',
              }}
            >
              R
            </text>
            <text
              x="312"
              y="162"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="35"
              fontWeight="500"
              style={{
                fontFamily: 'var(--font-cinzel), Georgia, "Times New Roman", serif',
              }}
            >
              M
            </text>
          </svg>

          {/* Center Star Home Hitbox */}
          <Link
            href="/"
            aria-label="ROOM Home"
            className="absolute left-1/2 top-1/2 z-10 h-[72%] w-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
          />

          {/* 4 Flanking Universe Icon Nodes (Zero Circular Border — Floating Crisp White Icons) */}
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

        <CyberDashTrack side="right" />
      </div>
    </section>
  );
}
