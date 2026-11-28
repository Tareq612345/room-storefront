/**
 * @file src/modules/animations-lab/components/AnimationsLabClient.tsx
 * @purpose Isolated Animation Sandbox (/lab/) running on the EXACT RA.ai 5-star horizon header:
 *   Tests 5 one-shot Genshin-style mixed Silver-White/Color Glitter FILL + Starburst explosion modes with ZERO idle motion after settling.
 */

"use client";

import {
  fetchResolvedUniversesForStorefront,
  getCachedOrganizerUniverses,
} from "@modules/universe-organizer";
import {
  RA_CENTER_INTERLOCK_DASHES,
  RA_CENTER_VIEWBOX,
  RA_GLYPHS,
  RA_LEFT_TRACK_DASHES,
  RA_LEFT_TRACK_VIEWBOX,
  RA_RIGHT_TRACK_DASHES,
  RA_RIGHT_TRACK_VIEWBOX,
  RA_STAR_FILL_SILHOUETTES,
  RA_STAR_META,
  RA_STAR_PATHS,
  type DashSegment,
  type StarSlotKey,
} from "@modules/universes/components/raVectorData";
import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";

interface LabUniverseNode {
  id: string;
  slug: string;
  name: string;
  iconPngUrl: string | null;
}

const ACCENT_PRESETS = [
  { id: "violet", label: "Genshin Violet", hex: "#8b6eff" },
  { id: "cyan", label: "Cryo Cyan", hex: "#4dd9e8" },
  { id: "rose", label: "Crimson Rose", hex: "#ec4899" },
  { id: "gold", label: "Primogem Gold", hex: "#eab308" },
  { id: "emerald", label: "Jade Emerald", hex: "#10b981" },
  { id: "silver", label: "Pure Silver", hex: "#cbd5e1" },
] as const;

type LabEffectMode =
  | "nova-burst"
  | "radial-bloom"
  | "stardust-ring"
  | "stiletto-flare"
  | "prism-echo";

const LAB_PROPOSALS: ReadonlyArray<{
  index: number;
  mode: LabEffectMode;
  badge: string;
  title: string;
  summary: string;
}> = [
  {
    index: 1,
    mode: "nova-burst",
    badge: "الأقرب لانفجار جنشن",
    title: "اقتراح 1: امتلاء الجليتار الفضي + انفجار موجة نجمية وشرارات رباعية",
    summary:
      "النجمة نفسها تمتليء بتدرج أبيض فضي ممزوج بلونك + جليتار + تطعيمات، مع موجة نجمة بتكبر وتختفي وشرارات نجمية تنفجر للخارج لمرة واحدة ثم تثبت 100%.",
  },
  {
    index: 2,
    mode: "radial-bloom",
    badge: "تفتّح من المركز",
    title: "اقتراح 2: امتلاء متفتّح من قلب النجمة (Radial Bloom Fill)",
    summary:
      "اللون الممزوج بالفضي والجليتار يتفتح من مركز النجمة نحو الإبر الأربع مع ومضة مزدوجة سريعة وتستقر النجمة ممتلئة وهادئة.",
  },
  {
    index: 3,
    mode: "stardust-ring",
    badge: "تطاير نجوم لامعة",
    title: "اقتراح 3: هالة نجوم متناثرة + تطعيم فضي محيطي",
    summary:
      "12 نجمة دقيقة تتطاير وتختفي عند الضغطة حول النجمة المضغوطة بينما تتعبأ النجمة باللون المجلتر وهالة فضية ثابتة.",
  },
  {
    index: 4,
    mode: "stiletto-flare",
    badge: "إشعاع الإبر",
    title: "اقتراح 4: توهّج إبر النجمة (Stiletto Needle Flare)",
    summary:
      "أثناء الضغطة يخرج شعاع طولي وعرضي سريع من إبر النجمة الحادة ويختفي، وتبقى النجمة ممتلئة باللون الفضي الممزوج والجليتار.",
  },
  {
    index: 5,
    mode: "prism-echo",
    badge: "بريق ماسي مزدوج",
    title: "اقتراح 5: صدى نجمتين متدرج + مسحة لمعان مائلة",
    summary:
      "صدى نجمتين (أبيض + لونك المختار) ينتشر لمرة واحدة مع مسحة ضوئية عابرة فوق الجليتار الداخلي ثم سكون تام.",
  },
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 139;
  const g = parseInt(full.slice(2, 4), 16) || 110;
  const b = parseInt(full.slice(4, 6), 16) || 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Normalized relative offsets (-1..+1) mapped onto each clicked RA.ai star's exact cx, cy, rx, ry
const RELATIVE_GLITTER_SPECKS: ReadonlyArray<{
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

// Burst particle directions (angle + distance) for Genshin-style one-shot explosion
const BURST_RAYS = [
  { deg: 0, dist: 1.18, size: 3.4 },
  { deg: 45, dist: 0.82, size: 2.6 },
  { deg: 90, dist: 1.15, size: 3.6 },
  { deg: 135, dist: 0.82, size: 2.5 },
  { deg: 180, dist: 1.18, size: 3.4 },
  { deg: 225, dist: 0.82, size: 2.6 },
  { deg: 270, dist: 1.15, size: 3.6 },
  { deg: 315, dist: 0.82, size: 2.5 },
  { deg: 22, dist: 0.96, size: 1.9 },
  { deg: 112, dist: 0.96, size: 1.9 },
  { deg: 202, dist: 0.96, size: 1.9 },
  { deg: 292, dist: 0.96, size: 1.9 },
] as const;

function CyberDashTrack({
  side,
  viewBox,
  segments,
}: {
  side: "left" | "right";
  viewBox: string;
  segments: readonly DashSegment[];
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `lab-fade-${side}-${uid}`;
  const maskId = `lab-mask-${side}-${uid}`;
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
            <rect x={maskX} y="70" width={maskWidth} height="215" fill={`url(#${gradId})`} />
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

function LabUniverseGlyph({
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
    ? "drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] drop-shadow-[0_0_8px_rgba(255,255,255,0.65)] scale-110"
    : "opacity-95 group-hover:opacity-100 group-hover:scale-110";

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

/**
 * Exact RA.ai 5-star horizon header where clicking ANY star turns THAT exact star silhouette into
 * a Genshin mixed Silver-White/Color Glitter Fill + filigree + plays the selected one-shot burst.
 */
function ExactStarHeaderExperiment({
  nodes,
  mode,
  accentHex,
  badge,
  index,
  title,
  summary,
}: {
  nodes: LabUniverseNode[];
  mode: LabEffectMode;
  accentHex: string;
  badge: string;
  index: number;
  title: string;
  summary: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [activeSlot, setActiveSlot] = useState<StarSlotKey>("s4");
  const [playNonce, setPlayNonce] = useState<number>(1);
  const [settled, setSettled] = useState<boolean>(true);

  const handleTrigger = useCallback((slot: StarSlotKey) => {
    setActiveSlot(slot);
    setPlayNonce((n) => n + 1);
    setSettled(false);
  }, []);

  useEffect(() => {
    if (settled) return;
    const t = window.setTimeout(() => setSettled(true), 580);
    return () => window.clearTimeout(t);
  }, [settled, playNonce]);

  const slotNodes: Record<Exclude<StarSlotKey, "c">, LabUniverseNode> =
    nodes.length >= 4
      ? {
          s1: nodes[0]!,
          s2: nodes[1]!,
          s4: nodes[2]!,
          s5: nodes[3]!,
        }
      : nodes.length === 3
        ? {
            s1: nodes[2]!,
            s2: nodes[0]!,
            s4: nodes[1]!,
            s5: nodes[2]!,
          }
        : {
            s1: nodes[0] ?? { id: "f1", slug: "anime", name: "Anime", iconPngUrl: null },
            s2: nodes[1] ?? { id: "f2", slug: "cars", name: "Cars", iconPngUrl: null },
            s4: nodes[2] ?? { id: "f3", slug: "gaming", name: "Gaming", iconPngUrl: null },
            s5: nodes[0] ?? { id: "f4", slug: "anime", name: "Anime", iconPngUrl: null },
          };

  const activeMeta = RA_STAR_META[activeSlot];
  const activeFillPath = RA_STAR_FILL_SILHOUETTES[activeSlot];

  const fillGradId = `ra-fill-${uid}`;
  const sheenGradId = `ra-sheen-${uid}`;
  const clipFillId = `ra-clip-${uid}`;
  const accentSoft = hexToRgba(accentHex, 0.35);

  const originStyle: React.CSSProperties = {
    transformOrigin: `${activeMeta.cx}px ${activeMeta.cy}px`,
  };

  return (
    <section className="border-y border-white/10 bg-[#050409] py-6">
      {/* Proposal Info Bar */}
      <div className="mx-auto mb-3 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4">
        <div dir="rtl" className="text-right">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{ backgroundColor: accentSoft, color: accentHex }}
            >
              اقتراح #{index} · {badge}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                settled
                  ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-400/40 bg-amber-500/15 text-amber-200"
              }`}
            >
              {settled ? "ثابت تماماً (0% حركة)" : "جاري الانفجار الضوئي..."}
            </span>
          </div>
          <h2 className="mt-1.5 text-base font-bold text-white sm:text-lg">{title}</h2>
          <p className="mt-0.5 text-xs text-white/60">{summary}</p>
        </div>

        <button
          type="button"
          onClick={() => handleTrigger(activeSlot)}
          className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:border-white/35 hover:bg-white/10"
        >
          إعادة الكليك على النجمة المختارة ↻
        </button>
      </div>

      {/* EXACT FULL-BLEED 5-STAR RA.ai HEADER — Zero Shape Changes */}
      <div className="relative w-full overflow-hidden py-2">
        <div className="flex h-[112px] min-[480px]:h-[142px] sm:h-[176px] md:h-[214px] lg:h-[246px] xl:h-[268px] w-full items-center justify-center">
          <CyberDashTrack
            side="left"
            viewBox={RA_LEFT_TRACK_VIEWBOX}
            segments={RA_LEFT_TRACK_DASHES}
          />

          <div className="relative h-full aspect-[530/215] shrink-0 select-none">
            <svg
              viewBox={RA_CENTER_VIEWBOX}
              className="block h-full w-full pointer-events-none"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                {/* Genshin Mixed Fill Gradient: Iridescent Silver-White blended with User's Chosen Accent */}
                <radialGradient
                  id={fillGradId}
                  cx="36%"
                  cy="30%"
                  r="76%"
                >
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                  <stop offset="32%" stopColor="#e2e8f0" stopOpacity="0.82" />
                  <stop offset="68%" stopColor={accentHex} stopOpacity="0.9" />
                  <stop offset="100%" stopColor={hexToRgba(accentHex, 0.98)} stopOpacity="0.98" />
                </radialGradient>

                <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                <clipPath id={clipFillId}>
                  <path d={activeFillPath} />
                </clipPath>
              </defs>

              {/* LAYER 1: Genshin Mixed Color + Silver-White + Glitter + Filigree FILL inside the EXACT clicked RA.ai star */}
              <g
                key={`fill-${activeSlot}-${playNonce}`}
                clipPath={`url(#${clipFillId})`}
                style={{
                  ...originStyle,
                  animation:
                    mode === "radial-bloom"
                      ? "raFillBloomOnce 460ms cubic-bezier(0.22,1,0.36,1) forwards"
                      : "raFillFadeOnce 360ms ease-out forwards",
                }}
              >
                {/* Mixed Silver-White + Chosen Color Enamel Gradient */}
                <path d={activeFillPath} fill={`url(#${fillGradId})`} />

                {/* Subtle central contrast core so white Universe icon pops crisply */}
                <circle
                  cx={activeMeta.cx}
                  cy={activeMeta.cy}
                  r={Math.min(activeMeta.rx, activeMeta.ry) * 0.42}
                  fill={hexToRgba(accentHex, 0.42)}
                />

                {/* Upper diagonal silver facet gleam */}
                <polygon
                  points={`${activeMeta.cx - activeMeta.rx},${activeMeta.cy - activeMeta.ry} ${activeMeta.cx + activeMeta.rx},${activeMeta.cy - activeMeta.ry} ${activeMeta.cx},${activeMeta.cy} ${activeMeta.cx - activeMeta.rx},${activeMeta.cy + activeMeta.ry * 0.35}`}
                  fill={`url(#${sheenGradId})`}
                />

                {/* Glitter stardust & 4-point sparkles distributed inside that exact star */}
                {RELATIVE_GLITTER_SPECKS.map((sp, i) => {
                  const sx = activeMeta.cx + sp.dx * activeMeta.rx;
                  const sy = activeMeta.cy + sp.dy * activeMeta.ry;
                  if (sp.star) {
                    const s = sp.r * 2.3;
                    return (
                      <path
                        key={i}
                        d={`M ${sx} ${sy - s} C ${sx + s * 0.14} ${sy - s * 0.14}, ${sx + s * 0.14} ${sy - s * 0.14}, ${sx + s} ${sy} C ${sx + s * 0.14} ${sy + s * 0.14}, ${sx + s * 0.14} ${sy + s * 0.14}, ${sx} ${sy + s} C ${sx - s * 0.14} ${sy + s * 0.14}, ${sx - s * 0.14} ${sy + s * 0.14}, ${sx - s} ${sy} C ${sx - s * 0.14} ${sy - s * 0.14}, ${sx - s * 0.14} ${sy - s * 0.14}, ${sx} ${sy - s} Z`}
                        fill="#ffffff"
                        fillOpacity="0.92"
                      />
                    );
                  }
                  return (
                    <circle
                      key={i}
                      cx={sx}
                      cy={sy}
                      r={sp.r}
                      fill={i % 2 === 0 ? "#ffffff" : "#e2e8f0"}
                      fillOpacity="0.86"
                    />
                  );
                })}

                {/* Ornamental metallic silver filigree ticks & inner halo ring inside the clicked star */}
                <line
                  x1={activeMeta.cx}
                  y1={activeMeta.cy - activeMeta.ry * 0.72}
                  x2={activeMeta.cx}
                  y2={activeMeta.cy - activeMeta.ry * 0.38}
                  stroke="#ffffff"
                  strokeOpacity="0.82"
                  strokeWidth="1.1"
                />
                <line
                  x1={activeMeta.cx}
                  y1={activeMeta.cy + activeMeta.ry * 0.38}
                  x2={activeMeta.cx}
                  y2={activeMeta.cy + activeMeta.ry * 0.72}
                  stroke="#ffffff"
                  strokeOpacity="0.82"
                  strokeWidth="1.1"
                />
                <circle
                  cx={activeMeta.cx}
                  cy={activeMeta.cy}
                  r={Math.min(activeMeta.rx, activeMeta.ry) * 0.34}
                  stroke="#ffffff"
                  strokeOpacity="0.55"
                  strokeWidth="0.9"
                  strokeDasharray="2.5 2"
                />

                {/* Mode 5: Diagonal prism sweep sheen inside the star fill */}
                {mode === "prism-echo" ? (
                  <rect
                    x={activeMeta.cx - activeMeta.rx * 1.4}
                    y={activeMeta.cy - activeMeta.ry * 1.2}
                    width={activeMeta.rx * 0.5}
                    height={activeMeta.ry * 2.4}
                    fill="rgba(255,255,255,0.75)"
                    style={{
                      ...originStyle,
                      animation: "raSheenSweepOnce 500ms ease-out forwards",
                    }}
                  />
                ) : null}
              </g>

              {/* LAYER 2: EXACT UNTOUCHED RA.ai 5-STAR LINES & DASHES & CFF R/M */}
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
              <path d={RA_STAR_PATHS.innerLeft} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.centerOuter} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.centerInner} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.innerRight} fill="#ffffff" fillRule="evenodd" />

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

              <path d={RA_GLYPHS.R} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_GLYPHS.M} fill="#ffffff" fillRule="evenodd" />

              {/* Static settled accent glow outline around active star (zero motion) */}
              <path
                d={activeFillPath}
                stroke={accentHex}
                strokeOpacity="0.95"
                strokeWidth="1.6"
                style={{ filter: `drop-shadow(0 0 8px ${accentHex})` }}
              />

              {/* LAYER 3: ONE-SHOT GENSHIN EXPLOSION EFFECTS ON THE EXACT CLICKED STAR (vanish completely after finishing) */}
              <g key={`burst-${activeSlot}-${playNonce}`}>
                {/* Expanding star shockwave (Modes 1, 2, 5) */}
                {mode === "nova-burst" || mode === "radial-bloom" || mode === "prism-echo" ? (
                  <path
                    d={activeFillPath}
                    stroke={accentHex}
                    strokeWidth="2.4"
                    style={{
                      ...originStyle,
                      animation: "raStarWaveOnce 520ms cubic-bezier(0.22,1,0.36,1) forwards",
                    }}
                  />
                ) : null}

                {/* Second white echo wave (Modes 2 & 5) */}
                {mode === "radial-bloom" || mode === "prism-echo" ? (
                  <path
                    d={activeFillPath}
                    stroke="#ffffff"
                    strokeWidth="1.6"
                    style={{
                      ...originStyle,
                      animation: "raStarWaveFastOnce 400ms cubic-bezier(0.22,1,0.36,1) forwards",
                    }}
                  />
                ) : null}

                {/* Micro 4-point star sparkles exploding outward from star center (Modes 1 & 3) */}
                {mode === "nova-burst" || mode === "stardust-ring"
                  ? BURST_RAYS.slice(0, mode === "nova-burst" ? 8 : 12).map((ray, i) => {
                      const rad = (ray.deg * Math.PI) / 180;
                      const tx = Math.cos(rad) * activeMeta.rx * ray.dist;
                      const ty = Math.sin(rad) * activeMeta.ry * ray.dist;
                      const s = ray.size;
                      const cx = activeMeta.cx;
                      const cy = activeMeta.cy;
                      return (
                        <path
                          key={i}
                          d={`M ${cx} ${cy - s} C ${cx + s * 0.14} ${cy - s * 0.14}, ${cx + s * 0.14} ${cy - s * 0.14}, ${cx + s} ${cy} C ${cx + s * 0.14} ${cy + s * 0.14}, ${cx + s * 0.14} ${cy + s * 0.14}, ${cx} ${cy + s} C ${cx - s * 0.14} ${cy + s * 0.14}, ${cx - s * 0.14} ${cy + s * 0.14}, ${cx - s} ${cy} C ${cx - s * 0.14} ${cy - s * 0.14}, ${cx - s * 0.14} ${cy - s * 0.14}, ${cx} ${cy - s} Z`}
                          fill={i % 2 === 0 ? "#ffffff" : accentHex}
                          style={
                            {
                              "--tx": `${tx.toFixed(1)}px`,
                              "--ty": `${ty.toFixed(1)}px`,
                              animation: "raSparkFlyOnce 540ms cubic-bezier(0.16,1,0.3,1) forwards",
                            } as React.CSSProperties
                          }
                        />
                      );
                    })
                  : null}

                {/* Stiletto cross light rays flaring from star tips (Mode 4) */}
                {mode === "stiletto-flare" ? (
                  <>
                    <line
                      x1={activeMeta.cx}
                      y1={activeMeta.cy - activeMeta.ry * 1.25}
                      x2={activeMeta.cx}
                      y2={activeMeta.cy + activeMeta.ry * 1.25}
                      stroke="#ffffff"
                      strokeWidth="2"
                      style={{
                        ...originStyle,
                        animation: "raRayVerticalOnce 460ms ease-out forwards",
                      }}
                    />
                    <line
                      x1={activeMeta.cx - activeMeta.rx * 1.35}
                      y1={activeMeta.cy}
                      x2={activeMeta.cx + activeMeta.rx * 1.35}
                      y2={activeMeta.cy}
                      stroke={accentHex}
                      strokeWidth="1.8"
                      style={{
                        ...originStyle,
                        animation: "raRayHorizontalOnce 460ms ease-out forwards",
                      }}
                    />
                  </>
                ) : null}
              </g>
            </svg>

            {/* Clickable Center Star Hitbox (also triggers Genshin fill & burst cleanly!) */}
            <button
              type="button"
              onClick={() => handleTrigger("c")}
              aria-label="ROOM Center Star"
              className="absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            />

            {/* 4 Flanking Star Hitboxes + Live Universe Icons */}
            {(["s1", "s2", "s4", "s5"] as const).map((slotKey) => {
              const node = slotNodes[slotKey];
              const meta = RA_STAR_META[slotKey];
              const isActive = activeSlot === slotKey;
              return (
                <button
                  key={slotKey}
                  type="button"
                  onClick={() => handleTrigger(slotKey)}
                  title={node.name}
                  aria-label={node.name}
                  style={{ left: meta.leftPct }}
                  className="group absolute top-1/2 z-10 flex h-10 w-10 sm:h-14 sm:w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
                >
                  <LabUniverseGlyph
                    slug={node.slug}
                    iconPngUrl={node.iconPngUrl}
                    isActive={isActive}
                  />
                </button>
              );
            })}
          </div>

          <CyberDashTrack
            side="right"
            viewBox={RA_RIGHT_TRACK_VIEWBOX}
            segments={RA_RIGHT_TRACK_DASHES}
          />
        </div>
      </div>
    </section>
  );
}

export function AnimationsLabClient() {
  const [customHex, setCustomHex] = useState<string>(ACCENT_PRESETS[0].hex);
  const [nodes, setNodes] = useState<LabUniverseNode[]>([
    { id: "d1", slug: "cars", name: "Cars", iconPngUrl: null },
    { id: "d2", slug: "gaming", name: "Gaming", iconPngUrl: null },
    { id: "d3", slug: "anime", name: "Anime", iconPngUrl: null },
  ]);

  useEffect(() => {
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
        if (active && resolved.length > 0) {
          setNodes(
            resolved.map((u) => ({
              id: u.id,
              slug: u.slug,
              name: u.name,
              iconPngUrl: u.iconPngUrl,
            }))
          );
        }
      } catch {
        // Keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#040308] text-white">
      <style jsx global>{`
        @keyframes raFillFadeOnce {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
        @keyframes raFillBloomOnce {
          0% {
            transform: scale(0.28);
            opacity: 0;
          }
          70% {
            transform: scale(1.03);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes raStarWaveOnce {
          0% {
            transform: scale(1);
            opacity: 0.95;
          }
          100% {
            transform: scale(1.62);
            opacity: 0;
          }
        }
        @keyframes raStarWaveFastOnce {
          0% {
            transform: scale(0.92);
            opacity: 0.9;
          }
          100% {
            transform: scale(1.38);
            opacity: 0;
          }
        }
        @keyframes raSparkFlyOnce {
          0% {
            transform: translate(0, 0) scale(0.4);
            opacity: 1;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translate(var(--tx), var(--ty)) scale(1.1);
            opacity: 0;
          }
        }
        @keyframes raRayVerticalOnce {
          0% {
            transform: scaleY(0.2);
            opacity: 1;
          }
          65% {
            transform: scaleY(1.1);
            opacity: 0.9;
          }
          100% {
            transform: scaleY(1.3);
            opacity: 0;
          }
        }
        @keyframes raRayHorizontalOnce {
          0% {
            transform: scaleX(0.2);
            opacity: 1;
          }
          65% {
            transform: scaleX(1.1);
            opacity: 0.9;
          }
          100% {
            transform: scaleX(1.3);
            opacity: 0;
          }
        }
        @keyframes raSheenSweepOnce {
          0% {
            transform: translateX(-80px) rotate(24deg);
            opacity: 0;
          }
          35% {
            opacity: 0.9;
          }
          100% {
            transform: translateX(130px) rotate(24deg);
            opacity: 0;
          }
        }
      `}</style>

      {/* Top Controls Bar */}
      <header className="border-b border-white/10 bg-[#090812]/95 px-4 py-5">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div dir="rtl" className="text-right">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-[11px] font-semibold text-white/80">
                معمل تجارب منفصل تماماً عن المتجر · /lab
              </span>
              <Link
                href="/lab/transitions/"
                className="inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                معمل انتقالات ملء الشاشة (/lab/transitions) →
              </Link>
            </div>
            <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              تجربة نفس هيدر الـ 5 نجوم بالظبط: ضغطة تعبي النجمة FILL بالفضي واللون + انفجار جنشن
            </h1>
            <p className="mt-1 text-xs text-white/60">
              اضغط على أي نجمة في أي اقتراح: شكل الهيدر الأصلي ثابت بدون تغيير، والضغطة تملا النجمة بجليتار + تدرج أبيض فضي مع لونك وتعمل انفجار لمرة واحدة ثم تثبت 100%.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-white/50">
              <input
                type="color"
                value={customHex}
                onChange={(e) => setCustomHex(e.target.value)}
                aria-label="اختيار لون مخصص"
                className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span>لونك:</span>
              <span className="font-mono text-[11px] uppercase text-white/85">{customHex}</span>
            </label>

            {ACCENT_PRESETS.map((item) => {
              const chosen = customHex.toLowerCase() === item.hex.toLowerCase();
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCustomHex(item.hex)}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                    chosen
                      ? "border-white/60 bg-white/15 text-white"
                      : "border-white/12 bg-white/5 text-white/65 hover:border-white/30"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/40"
                    style={{ backgroundColor: item.hex }}
                  />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="space-y-4 py-4">
        {LAB_PROPOSALS.map((prop) => (
          <ExactStarHeaderExperiment
            key={prop.index}
            nodes={nodes}
            mode={prop.mode}
            accentHex={customHex}
            badge={prop.badge}
            index={prop.index}
            title={prop.title}
            summary={prop.summary}
          />
        ))}
      </main>
    </div>
  );
}
