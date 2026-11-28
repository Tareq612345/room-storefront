/**
 * @file src/modules/star-bar/components/MorphingStarBarSvg.tsx
 * @purpose Shared Pixel-Accurate Morphed 5-Star Horizon Bar Renderer:
 *   - Untouched RA.ai 5-star horizon coordinates & CFF R/M glyphs + left/right speed-dash tracks
 *   - On active/clicked star: sculpted variable-thickness outer border with 4 diagonal protrusions in silver-infused chosen color
 *   - Dark abyssal cosmic interior with delicate colored perimeter glow, hairline nebula veins, pinpoint 4-point stars & cosmic dust
 *   - Always-gleaming Silver Astrolabe double circle behind the active star with filigree quadrant arcs & 4 diagonal silver stars
 *   - Seamless open-mouth edge fade + side dash-track tinting on S1/S5/S2/S4/Center
 *   - 3 configurable animation speeds with 0% idle motion after settling
 */

"use client";

import {
  RA_CENTER_INTERLOCK_DASHES,
  RA_CENTER_VIEWBOX,
  RA_GLYPHS,
  RA_LEFT_TRACK_DASHES,
  RA_LEFT_TRACK_VIEWBOX,
  RA_MORPHED_STARS,
  RA_RIGHT_TRACK_DASHES,
  RA_RIGHT_TRACK_VIEWBOX,
  RA_STAR_META,
  RA_STAR_PATHS,
  type DashSegment,
  type StarSlotKey,
} from "@modules/universes/components/raVectorData";
import Link from "next/link";
import { useId, type MouseEvent } from "react";
import {
  STAR_EFFECT_SPEED_MAP,
  blendWithWhite,
  hexToRgba,
  resolveSlotAccentHex,
} from "../helpers";
import type { StarBarConfig } from "../schema";

export interface StarHeaderNode {
  id: string;
  slug: string;
  name: string;
  iconPngUrl: string | null;
  accentColor?: string | null;
}

const COSMIC_SPECKS: ReadonlyArray<{
  dx: number;
  dy: number;
  r: number;
  star?: boolean;
}> = [
  { dx: 0, dy: -0.46, r: 1.45, star: true },
  { dx: 0.22, dy: -0.22, r: 1.15, star: true },
  { dx: -0.24, dy: -0.18, r: 0.9 },
  { dx: -0.44, dy: 0.02, r: 1.25, star: true },
  { dx: 0.45, dy: -0.02, r: 1.3, star: true },
  { dx: -0.18, dy: 0.24, r: 1.05, star: true },
  { dx: 0.23, dy: 0.21, r: 0.85 },
  { dx: 0.02, dy: 0.47, r: 1.35, star: true },
  { dx: -0.09, dy: -0.64, r: 0.75 },
  { dx: 0.08, dy: 0.62, r: 0.8 },
  { dx: -0.62, dy: 0.01, r: 0.8 },
  { dx: 0.61, dy: 0.0, r: 0.8 },
  { dx: -0.12, dy: -0.34, r: 0.7 },
  { dx: 0.14, dy: -0.36, r: 0.65 },
  { dx: -0.15, dy: 0.36, r: 0.7 },
  { dx: 0.13, dy: 0.38, r: 0.65 },
  { dx: -0.33, dy: -0.07, r: 0.75 },
  { dx: 0.33, dy: 0.07, r: 0.75 },
];

export function StarBarDashTrack({
  side,
  viewBox,
  segments,
  baseStrokeHex,
  activeTintHex,
  tintReach = "none",
}: {
  side: "left" | "right";
  viewBox: string;
  segments: readonly DashSegment[];
  baseStrokeHex: string;
  activeTintHex?: string;
  tintReach?: "none" | "near" | "strong";
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `sbar-fade-${side}-${uid}`;
  const maskId = `sbar-mask-${side}-${uid}`;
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
          {segments.map(([x1, x2, y], idx) => {
            const nearStar = side === "left" ? x2 > 220 : x1 < 1140;
            const veryClose = side === "left" ? x2 > 330 : x1 < 1030;
            const colored =
              Boolean(activeTintHex) &&
              tintReach !== "none" &&
              ((tintReach === "strong" &&
                ((nearStar && idx % 2 === 0) || (veryClose && idx % 3 !== 1))) ||
                (tintReach === "near" && veryClose && idx % 2 === 0));
            return (
              <line
                key={idx}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={colored && activeTintHex ? activeTintHex : baseStrokeHex}
                strokeOpacity={colored ? 0.95 : 1}
                strokeWidth={colored ? "1.65" : "1.2"}
                strokeLinecap="butt"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export function StarBarUniverseGlyph({
  slug,
  iconPngUrl,
  isActive,
}: {
  slug: string;
  iconPngUrl: string | null;
  isActive: boolean;
}) {
  const sizeClass =
    "h-4 w-4 min-[480px]:h-5 min-[480px]:w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 lg:h-8 lg:w-8 xl:h-9 xl:w-9 transition-all duration-300";
  const activeShadow = isActive
    ? "drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] drop-shadow-[0_0_8px_rgba(255,255,255,0.7)] scale-110 opacity-100"
    : "opacity-95 group-hover:opacity-100 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.55)]";

  if (iconPngUrl) {
    return (
      <img
        src={iconPngUrl}
        alt=""
        className={`${sizeClass} object-contain ${activeShadow}`}
      />
    );
  }
  if (slug === "cars") {
    return (
      <svg
        viewBox="0 0 24 24"
        className={`${sizeClass} text-white ${activeShadow}`}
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
        className={`${sizeClass} text-white ${activeShadow}`}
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
      className={`${sizeClass} text-white ${activeShadow}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16M4 12h16M7 7.5c3 1.5 7 1.5 10 0M7 16.5c3-1.5 7-1.5 10 0" />
    </svg>
  );
}

interface MorphingStarBarViewProps {
  config: StarBarConfig;
  slotNodes: Record<Exclude<StarSlotKey, "c">, StarHeaderNode | null>;
  activeSlot: StarSlotKey | null;
  playNonce: number;
  heightClassName?: string;
  onTriggerSlot: (slot: StarSlotKey, accentHex: string) => void;
  onHoverSlot?: (slot: StarSlotKey) => void;
  getHrefForSlot?: (slot: StarSlotKey) => string | null;
}

export function MorphingStarBarView({
  config,
  slotNodes,
  activeSlot,
  playNonce,
  heightClassName = "h-[112px] min-[480px]:h-[142px] sm:h-[176px] md:h-[214px] lg:h-[246px] xl:h-[268px]",
  onTriggerSlot,
  onHoverSlot,
  getHrefForSlot,
}: MorphingStarBarViewProps) {
  const uid = useId().replace(/:/g, "");
  const speedTiming = STAR_EFFECT_SPEED_MAP[config.starEffectSpeed];
  const shouldAnimate = playNonce > 0;

  const activeNodeAccent =
    activeSlot && activeSlot !== "c" ? slotNodes[activeSlot]?.accentColor : null;
  const activeAccentHex = activeSlot
    ? resolveSlotAccentHex(config, activeSlot, activeNodeAccent)
    : config.unifiedAccentHex;

  const lightSilverEdge = blendWithWhite(activeAccentHex, config.edgeWhiteBlend);
  const tipHighlightEdge = blendWithWhite(
    activeAccentHex,
    Math.min(0.92, config.edgeWhiteBlend + 0.24)
  );
  const faintRingTint = blendWithWhite(activeAccentHex, 0.82);

  const leftReach: "none" | "near" | "strong" = !config.trackDashTintEnabled
    ? "none"
    : activeSlot === "s1"
      ? "strong"
      : activeSlot === "s2" || activeSlot === "c"
        ? "near"
        : "none";

  const rightReach: "none" | "near" | "strong" = !config.trackDashTintEnabled
    ? "none"
    : activeSlot === "s5"
      ? "strong"
      : activeSlot === "s4" || activeSlot === "c"
        ? "near"
        : "none";

  const specks =
    config.glitterDensity === "rich" ? COSMIC_SPECKS : COSMIC_SPECKS.slice(0, 10);

  const ringGradId = `sb-ring-${uid}`;
  const rimGradId = `sb-rim-${uid}`;
  const cosmicBgId = `sb-sky-${uid}`;
  const innerClipId = `sb-inclip-${uid}`;
  const openMaskId = `sb-openmask-${uid}`;

  const activeMeta = activeSlot ? RA_STAR_META[activeSlot] : null;
  const morphed = activeSlot ? RA_MORPHED_STARS[activeSlot] : null;

  const originStyle: React.CSSProperties | undefined = activeMeta
    ? { transformOrigin: `${activeMeta.cx}px ${activeMeta.cy}px` }
    : undefined;

  const r1 = morphed ? morphed.ringRadius : 36;
  const r2 = r1 * 0.84;
  const cx = activeMeta ? activeMeta.cx : 684.936;
  const cy = activeMeta ? activeMeta.cy : 177.522;
  const veinScale = activeMeta ? Math.min(activeMeta.rx, activeMeta.ry) / 61.8 : 1;

  const cornerSparkPts = [45, 135, 225, 315].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * r1,
      y: cy + Math.sin(rad) * r1,
    };
  });

  const vein1 = `M ${cx - 22 * veinScale} ${cy - 4 * veinScale} L ${cx - 14 * veinScale} ${cy + 5 * veinScale} L ${cx - 19 * veinScale} ${cy + 14 * veinScale} L ${cx - 11 * veinScale} ${cy + 20 * veinScale}`;
  const vein2 = `M ${cx + 16 * veinScale} ${cy - 18 * veinScale} L ${cx + 21 * veinScale} ${cy - 9 * veinScale} L ${cx + 14 * veinScale} ${cy + 2 * veinScale}`;

  const renderSlotTrigger = (
    slotKey: StarSlotKey,
    ariaLabel: string,
    title: string | undefined,
    className: string,
    style: React.CSSProperties | undefined,
    child: React.ReactNode
  ) => {
    const slotNodeAccent = slotKey !== "c" ? slotNodes[slotKey]?.accentColor : null;
    const slotHex = resolveSlotAccentHex(config, slotKey, slotNodeAccent);
    const href = getHrefForSlot ? getHrefForSlot(slotKey) : null;

    if (href) {
      const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        e.preventDefault();
        onTriggerSlot(slotKey, slotHex);
      };
      return (
        <Link
          key={slotKey}
          href={href}
          prefetch={false}
          title={title}
          aria-label={ariaLabel}
          style={style}
          onMouseEnter={() => onHoverSlot?.(slotKey)}
          onFocus={() => onHoverSlot?.(slotKey)}
          onClick={handleLinkClick}
          className={className}
        >
          {child}
        </Link>
      );
    }

    return (
      <button
        key={slotKey}
        type="button"
        title={title}
        aria-label={ariaLabel}
        style={style}
        onClick={() => onTriggerSlot(slotKey, slotHex)}
        className={className}
      >
        {child}
      </button>
    );
  };

  return (
    <div className={`flex ${heightClassName} w-full items-center justify-center`}>
      <StarBarDashTrack
        side="left"
        viewBox={RA_LEFT_TRACK_VIEWBOX}
        segments={RA_LEFT_TRACK_DASHES}
        baseStrokeHex={config.baseLinesHex}
        activeTintHex={lightSilverEdge}
        tintReach={leftReach}
      />

      <div className="relative h-full aspect-[530/215] shrink-0 select-none">
        <svg
          viewBox={RA_CENTER_VIEWBOX}
          className="block h-full w-full pointer-events-none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="35%" stopColor="#e2e8f0" stopOpacity="0.92" />
              <stop offset="68%" stopColor={faintRingTint} stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.96" />
            </linearGradient>

            <linearGradient id={rimGradId} x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor={tipHighlightEdge} />
              <stop offset="45%" stopColor={lightSilverEdge} />
              <stop
                offset="75%"
                stopColor={blendWithWhite(
                  activeAccentHex,
                  Math.max(0.18, config.edgeWhiteBlend - 0.18)
                )}
              />
              <stop offset="100%" stopColor={tipHighlightEdge} />
            </linearGradient>

            <radialGradient id={cosmicBgId} cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor={config.innerVoidTopHex} stopOpacity="0.98" />
              <stop offset="62%" stopColor={config.innerVoidBottomHex} stopOpacity="0.98" />
              <stop
                offset="100%"
                stopColor={hexToRgba(activeAccentHex, config.innerGlowOpacity)}
                stopOpacity="0.96"
              />
            </radialGradient>

            {morphed ? (
              <clipPath id={innerClipId}>
                <path d={morphed.innerPath} />
              </clipPath>
            ) : null}

            <linearGradient id={openMaskId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={activeSlot === "s1" ? "black" : "white"} />
              <stop offset="4.5%" stopColor="white" />
              <stop offset="95.5%" stopColor="white" />
              <stop offset="100%" stopColor={activeSlot === "s5" ? "black" : "white"} />
            </linearGradient>
            <mask id={`${openMaskId}-box`}>
              <rect
                x="420"
                y="70"
                width="530"
                height="215"
                fill={`url(#${openMaskId})`}
              />
            </mask>
          </defs>

          {/* LAYER 1: BASE RA.ai 5-STAR HORIZON + INTERLOCK DASHES */}
          <path
            d={RA_STAR_PATHS.outerLeftStroke}
            stroke={config.baseLinesHex}
            strokeWidth="1.2"
            strokeLinecap="butt"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={RA_STAR_PATHS.outerRightStroke}
            stroke={config.baseLinesHex}
            strokeWidth="1.2"
            strokeLinecap="butt"
            vectorEffect="non-scaling-stroke"
          />
          <path d={RA_STAR_PATHS.innerLeft} fill={config.baseLinesHex} fillRule="evenodd" />
          <path d={RA_STAR_PATHS.centerOuter} fill={config.baseLinesHex} fillRule="evenodd" />
          <path d={RA_STAR_PATHS.centerInner} fill={config.baseLinesHex} fillRule="evenodd" />
          <path d={RA_STAR_PATHS.innerRight} fill={config.baseLinesHex} fillRule="evenodd" />

          {RA_CENTER_INTERLOCK_DASHES.map(([x1, x2, y], idx) => {
            const isLeftDash = x2 < 460;
            const isRightDash = x1 > 910;
            const activeConn =
              (isLeftDash && leftReach !== "none" && idx % 2 === 0) ||
              (isRightDash && rightReach !== "none" && idx % 2 === 0);
            return (
              <line
                key={idx}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={activeConn ? lightSilverEdge : config.baseLinesHex}
                strokeWidth={activeConn ? "1.65" : "1.2"}
                strokeLinecap="butt"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}

          {activeSlot && activeMeta && morphed ? (
            <>
              {/* LAYER 2 (BEHIND ACTIVE STAR): Always-Gleaming Silver Astrolabe Back Ring */}
              <g
                key={`ring-${activeSlot}-${playNonce}`}
                style={{
                  ...originStyle,
                  animation: shouldAnimate
                    ? `raRingPopOnce ${speedTiming.ringMs}ms cubic-bezier(0.22,1,0.36,1) forwards`
                    : undefined,
                  filter: `drop-shadow(0 0 7px ${hexToRgba(activeAccentHex, config.ringColorTintOpacity)})`,
                }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={r1}
                  stroke={`url(#${ringGradId})`}
                  strokeWidth="2.1"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={r2}
                  stroke="#ffffff"
                  strokeOpacity="0.6"
                  strokeWidth="0.85"
                />
                <path
                  d={`M ${cx - r1 * 0.65} ${cy - r1 * 0.56} Q ${cx - r1 * 0.45} ${cy - r1 * 0.72} ${cx - r1 * 0.25} ${cy - r1 * 0.80} M ${cx + r1 * 0.25} ${cy - r1 * 0.80} Q ${cx + r1 * 0.45} ${cy - r1 * 0.72} ${cx + r1 * 0.65} ${cy - r1 * 0.56}`}
                  stroke="#ffffff"
                  strokeOpacity="0.72"
                  strokeWidth="0.95"
                />
                <path
                  d={`M ${cx - r1 * 0.65} ${cy + r1 * 0.56} Q ${cx - r1 * 0.45} ${cy + r1 * 0.72} ${cx - r1 * 0.25} ${cy + r1 * 0.80} M ${cx + r1 * 0.25} ${cy + r1 * 0.80} Q ${cx + r1 * 0.45} ${cy + r1 * 0.72} ${cx + r1 * 0.65} ${cy + r1 * 0.56}`}
                  stroke="#ffffff"
                  strokeOpacity="0.72"
                  strokeWidth="0.95"
                />
                {cornerSparkPts.map((pt, idx) => {
                  const s = 4.5 * veinScale;
                  return (
                    <path
                      key={idx}
                      d={`M ${pt.x} ${pt.y - s} C ${pt.x + s * 0.16} ${pt.y - s * 0.16}, ${pt.x + s * 0.16} ${pt.y - s * 0.16}, ${pt.x + s} ${pt.y} C ${pt.x + s * 0.16} ${pt.y + s * 0.16}, ${pt.x + s * 0.16} ${pt.y + s * 0.16}, ${pt.x} ${pt.y + s} C ${pt.x - s * 0.16} ${pt.y + s * 0.16}, ${pt.x - s * 0.16} ${pt.y + s * 0.16}, ${pt.x - s} ${pt.y} C ${pt.x - s * 0.16} ${pt.y - s * 0.16}, ${pt.x - s * 0.16} ${pt.y - s * 0.16}, ${pt.x} ${pt.y - s} Z`}
                      fill="#ffffff"
                      fillOpacity="0.95"
                    />
                  );
                })}
              </g>

              {/* LAYER 3 (ACTIVE STAR): Morphed Border + 4 Protrusions + Cosmic Sky Interior */}
              <g
                key={`morph-${activeSlot}-${playNonce}`}
                mask={
                  activeSlot === "s1" || activeSlot === "s5"
                    ? `url(#${openMaskId}-box)`
                    : undefined
                }
                style={{
                  ...originStyle,
                  animation: shouldAnimate
                    ? `raFillBloomOnce ${speedTiming.morphMs}ms cubic-bezier(0.22,1,0.36,1) forwards`
                    : undefined,
                }}
              >
                <path
                  d={morphed.outerPath}
                  fill={`url(#${rimGradId})`}
                  stroke="#ffffff"
                  strokeOpacity="0.75"
                  strokeWidth="0.7"
                  style={{
                    filter: `drop-shadow(0 0 7px ${hexToRgba(activeAccentHex, 0.48)})`,
                  }}
                />

                <g clipPath={`url(#${innerClipId})`}>
                  <path d={morphed.innerPath} fill={`url(#${cosmicBgId})`} />

                  {config.innerGlowOpacity > 0.01 ? (
                    <path
                      d={morphed.innerPath}
                      fill="none"
                      stroke={activeAccentHex}
                      strokeOpacity={config.innerGlowOpacity}
                      strokeWidth="5.5"
                    />
                  ) : null}

                  <path
                    d={vein1}
                    stroke={faintRingTint}
                    strokeOpacity="0.52"
                    strokeWidth="0.8"
                  />
                  <path
                    d={vein2}
                    stroke="#ffffff"
                    strokeOpacity="0.45"
                    strokeWidth="0.7"
                  />

                  {specks.map((sp, i) => {
                    const sx = cx + sp.dx * activeMeta.rx;
                    const sy = cy + sp.dy * activeMeta.ry;
                    if (sp.star) {
                      const s = sp.r * 1.9;
                      return (
                        <path
                          key={i}
                          d={`M ${sx} ${sy - s} C ${sx + s * 0.14} ${sy - s * 0.14}, ${sx + s * 0.14} ${sy - s * 0.14}, ${sx + s} ${sy} C ${sx + s * 0.14} ${sy + s * 0.14}, ${sx + s * 0.14} ${sy + s * 0.14}, ${sx} ${sy + s} C ${sx - s * 0.14} ${sy + s * 0.14}, ${sx - s * 0.14} ${sy + s * 0.14}, ${sx - s} ${sy} C ${sx - s * 0.14} ${sy - s * 0.14}, ${sx - s * 0.14} ${sy - s * 0.14}, ${sx} ${sy - s} Z`}
                          fill="#ffffff"
                          fillOpacity="0.9"
                        />
                      );
                    }
                    return (
                      <circle
                        key={i}
                        cx={sx}
                        cy={sy}
                        r={sp.r * 0.72}
                        fill="#e2e8f0"
                        fillOpacity="0.72"
                      />
                    );
                  })}
                </g>

                {activeSlot === "c" ? (
                  <path
                    d={RA_STAR_PATHS.centerInner}
                    fill="#ffffff"
                    fillOpacity="0.88"
                    fillRule="evenodd"
                  />
                ) : null}
              </g>

              {/* LAYER 4: One-Shot Shockwave on Trigger Only */}
              {shouldAnimate ? (
                <path
                  key={`shock-${activeSlot}-${playNonce}`}
                  d={morphed.outerPath}
                  stroke={tipHighlightEdge}
                  strokeWidth="2.1"
                  style={{
                    ...originStyle,
                    animation: `raStarWaveOnce ${speedTiming.shockMs}ms cubic-bezier(0.22,1,0.36,1) forwards`,
                  }}
                />
              ) : null}
            </>
          ) : null}

          {/* Exact CFF vector outlines of R and M always stay cleanly visible */}
          <path d={RA_GLYPHS.R} fill={config.baseLinesHex} fillRule="evenodd" />
          <path d={RA_GLYPHS.M} fill={config.baseLinesHex} fillRule="evenodd" />
        </svg>

        {/* Center Star Home Hitbox */}
        {renderSlotTrigger(
          "c",
          "ROOM Home",
          "ROOM Home",
          "absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60",
          undefined,
          null
        )}

        {/* 4 Flanking Star Nodes */}
        {(["s1", "s2", "s4", "s5"] as const).map((slotKey) => {
          const node = slotNodes[slotKey];
          if (!node) return null;
          const meta = RA_STAR_META[slotKey];
          const isActive = activeSlot === slotKey;
          return renderSlotTrigger(
            slotKey,
            node.name,
            node.name,
            "group absolute top-1/2 z-10 flex h-10 w-10 sm:h-12 sm:w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60",
            { left: meta.leftPct },
            <StarBarUniverseGlyph
              slug={node.slug}
              iconPngUrl={node.iconPngUrl}
              isActive={isActive}
            />
          );
        })}
      </div>

      <StarBarDashTrack
        side="right"
        viewBox={RA_RIGHT_TRACK_VIEWBOX}
        segments={RA_RIGHT_TRACK_DASHES}
        baseStrokeHex={config.baseLinesHex}
        activeTintHex={lightSilverEdge}
        tintReach={rightReach}
      />
    </div>
  );
}
