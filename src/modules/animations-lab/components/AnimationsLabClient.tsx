/**
 * @file src/modules/animations-lab/components/AnimationsLabClient.tsx
 * @purpose Combined Isolated Star & Fill Playground (/lab/):
 *   Restores ALL 10 experiments together cleanly:
 *   - Section A (5 modes): Exact untouched RA.ai 5-star horizon header with Silver-White + Chosen-Color Glitter Fill & 5 one-shot Genshin explosions
 *   - Section B (5 modes): Ornate Star/Crest/Prism/Bridge/Reticle badges with custom color, glitter density toggle, & silver filigree inlays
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
  RA_MORPHED_STARS,
  RA_RIGHT_TRACK_DASHES,
  RA_RIGHT_TRACK_VIEWBOX,
  RA_STAR_FILL_SILHOUETTES,
  RA_STAR_META,
  RA_STAR_PATHS,
  type DashSegment,
  type StarSlotKey,
} from "@modules/universes/components/raVectorData";
import { useCallback, useEffect, useId, useState } from "react";
import {
  LabCategoryHeader,
  type LabIconCategory,
  type StarFilterOption,
  type UniverseShapeOption,
} from "./LabCategoryHeader";
import {
  UniverseShapesLabSection,
  type LabShapeUniverseItem,
} from "./UniverseShapesLabSection";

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

type GlitterDensity = "medium" | "rich";
type LabEffectMode =
  | "nova-burst"
  | "radial-bloom"
  | "stardust-ring"
  | "stiletto-flare"
  | "prism-echo";

const RA_PROPOSALS: ReadonlyArray<{
  index: number;
  mode: LabEffectMode;
  badge: string;
  title: string;
  summary: string;
}> = [
  {
    index: 1,
    mode: "nova-burst",
    badge: "RA.ai + انفجار جنشن",
    title: "تجربة 1 (هيدر RA الأصلي): امتلاء الجليتار الفضي + انفجار موجة نجمية وشرارات",
    summary:
      "النجمة نفسها تمتليء بتدرج أبيض فضي ممزوج بلونك + جليتار + تطعيمات، مع موجة نجمة بتكبر وتختفي وشرارات رباعية لمرة واحدة ثم ثبات تام.",
  },
  {
    index: 2,
    mode: "radial-bloom",
    badge: "RA.ai + تفتّح من المركز",
    title: "تجربة 2 (هيدر RA الأصلي): امتلاء متفتّح من قلب النجمة (Radial Bloom Fill)",
    summary:
      "اللون الممزوج بالفضي والجليتار يتفتح من مركز النجمة نحو الإبر الأربع مع ومضة مزدوجة سريعة وتستقر النجمة ممتلئة وهادئة.",
  },
  {
    index: 3,
    mode: "stardust-ring",
    badge: "RA.ai + تطاير نجوم",
    title: "تجربة 3 (هيدر RA الأصلي): هالة نجوم متناثرة + تطعيم فضي محيطي",
    summary:
      "12 نجمة دقيقة تتطاير وتختفي عند الضغطة حول النجمة المضغوطة بينما تتعبأ النجمة باللون المجلتر وهالة فضية ثابتة.",
  },
  {
    index: 4,
    mode: "stiletto-flare",
    badge: "RA.ai + إشعاع الإبر",
    title: "تجربة 4 (هيدر RA الأصلي): توهّج إبر النجمة (Stiletto Needle Flare)",
    summary:
      "أثناء الضغطة يخرج شعاع طولي وعرضي سريع من إبر النجمة الحادة ويختفي، وتبقى النجمة ممتلئة باللون الفضي الممزوج والجليتار.",
  },
  {
    index: 5,
    mode: "prism-echo",
    badge: "RA.ai + بريق ماسي مزدوج",
    title: "تجربة 5 (هيدر RA الأصلي): صدى نجمتين متدرج + مسحة لمعان مائلة",
    summary:
      "صدى نجمتين (أبيض + لونك المختار) ينتشر لمرة واحدة مع مسحة ضوئية عابرة فوق الجليتار الداخلي ثم سكون تام.",
  },
];

interface OrnateStageNode {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  completed?: boolean;
}

const ORNATE_STAGE_NODES: OrnateStageNode[] = [
  {
    id: "n1",
    label: "Cars Universe",
    subtitle: "Stage I · High-Octane Garage",
    description: "شارة غير نشطة بخلفية فضية مطفية خفيفة وتطعيمات هادئة — وعند الضغط تتلوّن بتدرجك المختار مع الجليتار وتثبت بدون حركة.",
    completed: false,
  },
  {
    id: "n2",
    label: "Gaming Arena",
    subtitle: "Stage II · Tactical Setup",
    description: "أيقونة متوسطة بهوية الألعاب — انتقال ناعم لمرة واحدة مع لمعان فضي-أبيض داخلي وتطعيمات هندسية ثم سكون كامل.",
    completed: true,
  },
  {
    id: "n3",
    label: "Anime Vault",
    subtitle: "Stage III · Celestial Archive",
    description: "مساحة داخلية غنية بتدرج اللون مع الأبيض الفضي، حبيبات جليتار ثابتة، وتطعيمات معدنية دقيقة.",
    completed: true,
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

/** Blend chosen hue toward silver-white for luminous pastel rim & dash highlights */
function blendWithWhite(hex: string, whiteRatio: number): string {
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
  const nr = Math.round(r + (248 - r) * whiteRatio);
  const ng = Math.round(g + (250 - g) * whiteRatio);
  const nb = Math.round(b + (255 - b) * whiteRatio);
  return `rgb(${nr}, ${ng}, ${nb})`;
}

const RELATIVE_GLITTER_SPECKS: ReadonlyArray<{ dx: number; dy: number; r: number; star?: boolean }> = [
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

const ORNATE_SPECKS_BASE: ReadonlyArray<{ x: number; y: number; r: number; o: number; star?: boolean }> = [
  { x: 50, y: 24, r: 1.35, o: 0.95, star: true },
  { x: 38, y: 39, r: 0.9, o: 0.85 },
  { x: 63, y: 37, r: 1.1, o: 0.9, star: true },
  { x: 29, y: 51, r: 0.85, o: 0.8 },
  { x: 71, y: 49, r: 1.25, o: 0.95, star: true },
  { x: 43, y: 63, r: 1.0, o: 0.85 },
  { x: 58, y: 66, r: 0.8, o: 0.78 },
  { x: 50, y: 76, r: 1.2, o: 0.92, star: true },
  { x: 34, y: 58, r: 0.65, o: 0.75 },
  { x: 66, y: 57, r: 0.7, o: 0.78 },
  { x: 46, y: 33, r: 0.65, o: 0.82 },
  { x: 55, y: 31, r: 0.75, o: 0.8 },
  { x: 23, y: 50, r: 0.95, o: 0.88 },
  { x: 77, y: 50, r: 0.95, o: 0.88 },
];

const ORNATE_SPECKS_EXTRA: ReadonlyArray<{ x: number; y: number; r: number; o: number; star?: boolean }> = [
  { x: 45, y: 28, r: 0.6, o: 0.85 },
  { x: 56, y: 27, r: 0.55, o: 0.8 },
  { x: 35, y: 44, r: 1.05, o: 0.9, star: true },
  { x: 65, y: 44, r: 0.7, o: 0.82 },
  { x: 36, y: 55, r: 0.6, o: 0.75 },
  { x: 64, y: 62, r: 1.05, o: 0.9, star: true },
  { x: 50, y: 42, r: 0.55, o: 0.72 },
  { x: 45, y: 58, r: 0.6, o: 0.76 },
  { x: 55, y: 59, r: 0.65, o: 0.82 },
  { x: 39, y: 69, r: 0.7, o: 0.8 },
  { x: 61, y: 70, r: 0.65, o: 0.78 },
];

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
  activeTintHex,
  tintReach = "none",
}: {
  side: "left" | "right";
  viewBox: string;
  segments: readonly DashSegment[];
  activeTintHex?: string;
  tintReach?: "none" | "near" | "strong";
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `lab-fade-${side}-${uid}`;
  const maskId = `lab-mask-${side}-${uid}`;
  const maskX = side === "left" ? 0 : 950;
  const maskWidth = side === "left" ? 420 : 419.872;

  return (
    <div className="relative h-full flex-1 min-w-0 select-none" aria-hidden="true">
      <svg viewBox={viewBox} preserveAspectRatio="none" className="block h-full w-full" fill="none">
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
          {segments.map(([x1, x2, y], idx) => {
            const nearStar = side === "left" ? x2 > 220 : x1 < 1140;
            const veryClose = side === "left" ? x2 > 330 : x1 < 1030;
            const colored =
              Boolean(activeTintHex) &&
              tintReach !== "none" &&
              ((tintReach === "strong" && ((nearStar && idx % 2 === 0) || (veryClose && idx % 3 !== 1))) ||
                (tintReach === "near" && veryClose && idx % 2 === 0));
            return (
              <line
                key={idx}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={colored && activeTintHex ? activeTintHex : "#ffffff"}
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
    return <img src={iconPngUrl} alt="" className={`${sizeClass} object-contain ${activeShadow}`} />;
  }
  if (slug === "cars") {
    return (
      <svg viewBox="0 0 24 24" className={`${sizeClass} text-white ${activeShadow}`} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 14l1.5-4.5A2 2 0 0 1 8.4 8h7.2a2 2 0 0 1 1.9 1.5L19 14" />
        <rect x="3" y="14" width="18" height="4" rx="1.5" />
        <circle cx="7" cy="18" r="1.5" fill="currentColor" />
        <circle cx="17" cy="18" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (slug === "gaming") {
    return (
      <svg viewBox="0 0 24 24" className={`${sizeClass} text-white ${activeShadow}`} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 11h4M8 9v4M15.5 11.5h.01M17.5 10.5h.01" strokeLinecap="round" />
        <path d="M4.5 16.5L6 9.5A3 3 0 0 1 8.9 7h6.2A3 3 0 0 1 18 9.5l1.5 7a2 2 0 0 1-3.3 1.7L14 16h-4l-2.2 2.2a2 2 0 0 1-3.3-1.7Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`${sizeClass} text-white ${activeShadow}`} fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16M4 12h16M7 7.5c3 1.5 7 1.5 10 0M7 16.5c3-1.5 7-1.5 10 0" />
    </svg>
  );
}

/* ---------- FEATURED: Morphed RA.ai Star Border + 4 Protrusions + Cosmic Sky + Always-Silver Ring ---------- */
function MorphedHeaderExperiment({
  nodes,
  accentHex,
  glitterDensity,
}: {
  nodes: LabUniverseNode[];
  accentHex: string;
  glitterDensity: GlitterDensity;
}) {
  const uid = useId().replace(/:/g, "");
  const [activeSlot, setActiveSlot] = useState<StarSlotKey>("s1");
  const [playNonce, setPlayNonce] = useState<number>(1);
  const [settled, setSettled] = useState<boolean>(true);

  const handleTrigger = useCallback((slot: StarSlotKey) => {
    setActiveSlot(slot);
    setPlayNonce((n) => n + 1);
    setSettled(false);
  }, []);

  useEffect(() => {
    if (settled) return;
    const t = window.setTimeout(() => setSettled(true), 520);
    return () => window.clearTimeout(t);
  }, [settled, playNonce]);

  const slotNodes: Record<Exclude<StarSlotKey, "c">, LabUniverseNode> =
    nodes.length >= 4
      ? { s1: nodes[0]!, s2: nodes[1]!, s4: nodes[2]!, s5: nodes[3]! }
      : nodes.length === 3
        ? { s1: nodes[2]!, s2: nodes[0]!, s4: nodes[1]!, s5: nodes[2]! }
        : {
            s1: nodes[0] ?? { id: "f1", slug: "anime", name: "Anime", iconPngUrl: null },
            s2: nodes[1] ?? { id: "f2", slug: "cars", name: "Cars", iconPngUrl: null },
            s4: nodes[2] ?? { id: "f3", slug: "gaming", name: "Gaming", iconPngUrl: null },
            s5: nodes[0] ?? { id: "f4", slug: "anime", name: "Anime", iconPngUrl: null },
          };

  const activeMeta = RA_STAR_META[activeSlot];
  const morphed = RA_MORPHED_STARS[activeSlot];

  // Lighter silver-infused edge colors ("الحواف اللي برا هتكون باللون المختار بس أخف أكن فيه لمعة فضي")
  const lightSilverEdge = blendWithWhite(accentHex, 0.54);
  const tipHighlightEdge = blendWithWhite(accentHex, 0.78);
  const faintRingTint = blendWithWhite(accentHex, 0.82);

  // Connected dash line illumination for S1 (left), S5 (right), S2/S4/C
  const leftReach =
    activeSlot === "s1" ? "strong" : activeSlot === "s2" || activeSlot === "c" ? "near" : "none";
  const rightReach =
    activeSlot === "s5" ? "strong" : activeSlot === "s4" || activeSlot === "c" ? "near" : "none";

  const specks = glitterDensity === "rich" ? RELATIVE_GLITTER_SPECKS : RELATIVE_GLITTER_SPECKS.slice(0, 10);

  const ringGradId = `mr-ring-${uid}`;
  const rimGradId = `mr-rim-${uid}`;
  const cosmicBgId = `mr-sky-${uid}`;
  const innerClipId = `mr-inclip-${uid}`;
  const openMaskId = `mr-openmask-${uid}`;

  const originStyle: React.CSSProperties = {
    transformOrigin: `${activeMeta.cx}px ${activeMeta.cy}px`,
  };

  // Ring & corner sparkle angles (45, 135, 225, 315 deg) around (cx, cy)
  const r1 = morphed.ringRadius;
  const r2 = morphed.ringRadius * 0.84;
  const cornerSparkPts = [45, 135, 225, 315].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: activeMeta.cx + Math.cos(rad) * r1,
      y: activeMeta.cy + Math.sin(rad) * r1,
    };
  });

  // Delicate cosmic lightning/nebula hairline veins inside dark inner void
  const veinScale = Math.min(activeMeta.rx, activeMeta.ry) / 61.8;
  const cx = activeMeta.cx;
  const cy = activeMeta.cy;
  const vein1 = `M ${cx - 22 * veinScale} ${cy - 4 * veinScale} L ${cx - 14 * veinScale} ${cy + 5 * veinScale} L ${cx - 19 * veinScale} ${cy + 14 * veinScale} L ${cx - 11 * veinScale} ${cy + 20 * veinScale}`;
  const vein2 = `M ${cx + 16 * veinScale} ${cy - 18 * veinScale} L ${cx + 21 * veinScale} ${cy - 9 * veinScale} L ${cx + 14 * veinScale} ${cy + 2 * veinScale}`;

  return (
    <section className="border-y-2 border-white/20 bg-[#040309] py-7">
      <div className="mx-auto mb-3 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4">
        <div dir="rtl" className="text-right">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3 py-0.5 text-xs font-bold"
              style={{ backgroundColor: hexToRgba(accentHex, 0.25), color: lightSilverEdge }}
            >
              ★ التصميم الجديد المدمج على الشريط الرئيسي RA.ai
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                settled
                  ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-400/40 bg-amber-500/15 text-amber-200"
              }`}
            >
              {settled ? "ثابت تماماً (0% حركة)" : "جاري التحول..."}
            </span>
          </div>
          <h2 className="mt-1.5 text-base font-bold text-white sm:text-lg">
            تحول حدود نجمة RA.ai (تخن ورفع + 4 بروزات بين الرؤوس + قلب كوني داكن بتطعيمة خفيفة + دائرة فضية خلفية + تلوين خطوط الشريط الجانبية)
          </h2>
          <p className="mt-0.5 text-xs text-white/65">
            اضغط على أي نجمة (خاصة الأولى شمالاً أو يميناً لترى اتصالها وتلوين خطوط الشريط الخارجي!) — عند الاستقرار تتوقف تماماً بدون حركة مستمرة.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleTrigger(activeSlot)}
          className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:border-white/45 hover:bg-white/15"
        >
          إعادة التحول ↻
        </button>
      </div>

      <div className="relative w-full overflow-hidden py-3">
        <div className="flex h-[116px] min-[480px]:h-[148px] sm:h-[184px] md:h-[224px] lg:h-[258px] xl:h-[280px] w-full items-center justify-center">
          <CyberDashTrack
            side="left"
            viewBox={RA_LEFT_TRACK_VIEWBOX}
            segments={RA_LEFT_TRACK_DASHES}
            activeTintHex={lightSilverEdge}
            tintReach={leftReach}
          />

          <div className="relative h-full aspect-[530/215] shrink-0 select-none">
            <svg viewBox={RA_CENTER_VIEWBOX} className="block h-full w-full pointer-events-none" fill="none" aria-hidden="true">
              <defs>
                {/* Element #3 Behind Star: Always Luminous Gleaming Silver with subtle tint touches */}
                <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
                  <stop offset="35%" stopColor="#e2e8f0" stopOpacity="0.92" />
                  <stop offset="68%" stopColor={faintRingTint} stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.96" />
                </linearGradient>

                {/* Sculpted Morphed Border: Lighter Chosen Color blended with Silver Gloss */}
                <linearGradient id={rimGradId} x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stopColor={tipHighlightEdge} />
                  <stop offset="45%" stopColor={lightSilverEdge} />
                  <stop offset="75%" stopColor={blendWithWhite(accentHex, 0.35)} />
                  <stop offset="100%" stopColor={tipHighlightEdge} />
                </linearGradient>

                {/* Dark Abyssal Cosmic Sky Interior + subtle tint near perimeter rim */}
                <radialGradient id={cosmicBgId} cx="50%" cy="50%" r="58%">
                  <stop offset="0%" stopColor="#090714" stopOpacity="0.98" />
                  <stop offset="62%" stopColor="#130f26" stopOpacity="0.98" />
                  <stop offset="100%" stopColor={hexToRgba(accentHex, 0.34)} stopOpacity="0.96" />
                </radialGradient>

                <clipPath id={innerClipId}>
                  <path d={morphed.innerPath} />
                </clipPath>

                {/* Soft fade mask on open ends of S1/S5 so sky & border flow naturally out toward track lines */}
                <linearGradient id={openMaskId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={activeSlot === "s1" ? "black" : "white"} />
                  <stop offset="4.5%" stopColor="white" />
                  <stop offset="95.5%" stopColor="white" />
                  <stop offset="100%" stopColor={activeSlot === "s5" ? "black" : "white"} />
                </linearGradient>
                <mask id={`${openMaskId}-box`}>
                  <rect x="420" y="70" width="530" height="215" fill={`url(#${openMaskId})`} />
                </mask>
              </defs>

              {/* LAYER 1: BASE UNTOUCHED RA.ai 5 STARS + INTERLOCK DASHES */}
              <path d={RA_STAR_PATHS.outerLeftStroke} stroke="#ffffff" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              <path d={RA_STAR_PATHS.outerRightStroke} stroke="#ffffff" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              <path d={RA_STAR_PATHS.innerLeft} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.centerOuter} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.centerInner} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.innerRight} fill="#ffffff" fillRule="evenodd" />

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
                    stroke={activeConn ? lightSilverEdge : "#ffffff"}
                    strokeWidth={activeConn ? "1.65" : "1.2"}
                    strokeLinecap="butt"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}

              {/* LAYER 2 (BEHIND ACTIVE STAR): Element #3 Always-Gleaming Silver Astrolabe Circle + Arcane Notches + 4 Corner Stars */}
              <g
                key={`ring-${activeSlot}-${playNonce}`}
                style={{
                  ...originStyle,
                  animation: "raRingPopOnce 460ms cubic-bezier(0.22,1,0.36,1) forwards",
                  filter: `drop-shadow(0 0 8px ${hexToRgba(accentHex, 0.35)}) drop-shadow(0 0 4px rgba(255,255,255,0.65))`,
                }}
              >
                <circle cx={cx} cy={cy} r={r1} stroke={`url(#${ringGradId})`} strokeWidth="2.1" />
                <circle cx={cx} cy={cy} r={r2} stroke="#ffffff" strokeOpacity="0.6" strokeWidth="0.85" />
                {/* Subtle arcane silver filigree arcs etched between inner & outer rings */}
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
                {/* 4 Silver diagonal micro-stars sitting cleanly on the back circle */}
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

              {/* LAYER 3 (TRANSFORMED CLICKED STAR): Sculpted Variable Border + 4 Protrusions + Cosmic Sky Interior */}
              <g
                key={`morph-${activeSlot}-${playNonce}`}
                mask={activeSlot === "s1" || activeSlot === "s5" ? `url(#${openMaskId}-box)` : undefined}
                style={{
                  ...originStyle,
                  animation: "raFillBloomOnce 420ms cubic-bezier(0.22,1,0.36,1) forwards",
                }}
              >
                {/* Sculpted outer metallic border (light silver-tinted accent glow) */}
                <path
                  d={morphed.outerPath}
                  fill={`url(#${rimGradId})`}
                  stroke="#ffffff"
                  strokeOpacity="0.75"
                  strokeWidth="0.7"
                  style={{ filter: `drop-shadow(0 0 8px ${hexToRgba(accentHex, 0.55)})` }}
                />

                {/* Inner dark cosmic abyssal nebula cutout */}
                <g clipPath={`url(#${innerClipId})`}>
                  <path d={morphed.innerPath} fill={`url(#${cosmicBgId})`} />

                  {/* Faint inner color mist edge glow ("تطعيمة لون خفيفة فالشكل اللي جوا") */}
                  <path
                    d={morphed.innerPath}
                    fill="none"
                    stroke={accentHex}
                    strokeOpacity="0.32"
                    strokeWidth="5.5"
                  />

                  {/* Delicate cosmic hairline veins + subtle mist wisps */}
                  <path d={vein1} stroke={faintRingTint} strokeOpacity="0.52" strokeWidth="0.8" />
                  <path d={vein2} stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.7" />

                  {/* Crisp tiny white 4-point pinpoint stars + fine cosmic dust */}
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
                    return <circle key={i} cx={sx} cy={sy} r={sp.r * 0.72} fill="#e2e8f0" fillOpacity="0.72" />;
                  })}
                </g>

                {/* If center star active, draw crisp inner nested star & RM clearly above cosmic sky */}
                {activeSlot === "c" ? (
                  <path d={RA_STAR_PATHS.centerInner} fill="#ffffff" fillOpacity="0.88" fillRule="evenodd" />
                ) : null}
              </g>

              {/* LAYER 4: One-shot silver-accent shockwave burst fading cleanly out */}
              <path
                key={`shock-${activeSlot}-${playNonce}`}
                d={morphed.outerPath}
                stroke={tipHighlightEdge}
                strokeWidth="2.1"
                style={{ ...originStyle, animation: "raStarWaveOnce 480ms cubic-bezier(0.22,1,0.36,1) forwards" }}
              />

              {/* Crisp serif R & M stay cleanly readable */}
              <path d={RA_GLYPHS.R} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_GLYPHS.M} fill="#ffffff" fillRule="evenodd" />
            </svg>

            <button
              type="button"
              onClick={() => handleTrigger("c")}
              aria-label="ROOM Center Star"
              className="absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            />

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
                  <LabUniverseGlyph slug={node.slug} iconPngUrl={node.iconPngUrl} isActive={isActive} />
                </button>
              );
            })}
          </div>

          <CyberDashTrack
            side="right"
            viewBox={RA_RIGHT_TRACK_VIEWBOX}
            segments={RA_RIGHT_TRACK_DASHES}
            activeTintHex={lightSilverEdge}
            tintReach={rightReach}
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- SECTION A: Exact RA.ai 5-Star Header Experiments (5 modes) ---------- */
function ExactStarHeaderExperiment({
  nodes,
  mode,
  accentHex,
  glitterDensity,
  badge,
  index,
  title,
  summary,
}: {
  nodes: LabUniverseNode[];
  mode: LabEffectMode;
  accentHex: string;
  glitterDensity: GlitterDensity;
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
      ? { s1: nodes[0]!, s2: nodes[1]!, s4: nodes[2]!, s5: nodes[3]! }
      : nodes.length === 3
        ? { s1: nodes[2]!, s2: nodes[0]!, s4: nodes[1]!, s5: nodes[2]! }
        : {
            s1: nodes[0] ?? { id: "f1", slug: "anime", name: "Anime", iconPngUrl: null },
            s2: nodes[1] ?? { id: "f2", slug: "cars", name: "Cars", iconPngUrl: null },
            s4: nodes[2] ?? { id: "f3", slug: "gaming", name: "Gaming", iconPngUrl: null },
            s5: nodes[0] ?? { id: "f4", slug: "anime", name: "Anime", iconPngUrl: null },
          };

  const activeMeta = RA_STAR_META[activeSlot];
  const activeFillPath = RA_STAR_FILL_SILHOUETTES[activeSlot];
  const specks = glitterDensity === "rich" ? RELATIVE_GLITTER_SPECKS : RELATIVE_GLITTER_SPECKS.slice(0, 10);

  const fillGradId = `ra-fill-${uid}`;
  const sheenGradId = `ra-sheen-${uid}`;
  const clipFillId = `ra-clip-${uid}`;
  const accentSoft = hexToRgba(accentHex, 0.35);

  const originStyle: React.CSSProperties = {
    transformOrigin: `${activeMeta.cx}px ${activeMeta.cy}px`,
  };

  return (
    <section className="border-y border-white/10 bg-[#050409] py-6">
      <div className="mx-auto mb-3 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4">
        <div dir="rtl" className="text-right">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold" style={{ backgroundColor: accentSoft, color: accentHex }}>
              تجربة #{index} · {badge}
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
          إعادة الكليك ↻
        </button>
      </div>

      <div className="relative w-full overflow-hidden py-2">
        <div className="flex h-[112px] min-[480px]:h-[142px] sm:h-[176px] md:h-[214px] lg:h-[246px] xl:h-[268px] w-full items-center justify-center">
          <CyberDashTrack side="left" viewBox={RA_LEFT_TRACK_VIEWBOX} segments={RA_LEFT_TRACK_DASHES} />

          <div className="relative h-full aspect-[530/215] shrink-0 select-none">
            <svg viewBox={RA_CENTER_VIEWBOX} className="block h-full w-full pointer-events-none" fill="none" aria-hidden="true">
              <defs>
                <radialGradient id={fillGradId} cx="36%" cy="30%" r="76%">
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
                <path d={activeFillPath} fill={`url(#${fillGradId})`} />
                <circle
                  cx={activeMeta.cx}
                  cy={activeMeta.cy}
                  r={Math.min(activeMeta.rx, activeMeta.ry) * 0.42}
                  fill={hexToRgba(accentHex, 0.42)}
                />
                <polygon
                  points={`${activeMeta.cx - activeMeta.rx},${activeMeta.cy - activeMeta.ry} ${activeMeta.cx + activeMeta.rx},${activeMeta.cy - activeMeta.ry} ${activeMeta.cx},${activeMeta.cy} ${activeMeta.cx - activeMeta.rx},${activeMeta.cy + activeMeta.ry * 0.35}`}
                  fill={`url(#${sheenGradId})`}
                />

                {specks.map((sp, i) => {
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
                  return <circle key={i} cx={sx} cy={sy} r={sp.r} fill={i % 2 === 0 ? "#ffffff" : "#e2e8f0"} fillOpacity="0.86" />;
                })}

                <line x1={activeMeta.cx} y1={activeMeta.cy - activeMeta.ry * 0.72} x2={activeMeta.cx} y2={activeMeta.cy - activeMeta.ry * 0.38} stroke="#ffffff" strokeOpacity="0.82" strokeWidth="1.1" />
                <line x1={activeMeta.cx} y1={activeMeta.cy + activeMeta.ry * 0.38} x2={activeMeta.cx} y2={activeMeta.cy + activeMeta.ry * 0.72} stroke="#ffffff" strokeOpacity="0.82" strokeWidth="1.1" />
                <circle cx={activeMeta.cx} cy={activeMeta.cy} r={Math.min(activeMeta.rx, activeMeta.ry) * 0.34} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.9" strokeDasharray="2.5 2" />

                {mode === "prism-echo" ? (
                  <rect
                    x={activeMeta.cx - activeMeta.rx * 1.4}
                    y={activeMeta.cy - activeMeta.ry * 1.2}
                    width={activeMeta.rx * 0.5}
                    height={activeMeta.ry * 2.4}
                    fill="rgba(255,255,255,0.75)"
                    style={{ ...originStyle, animation: "raSheenSweepOnce 500ms ease-out forwards" }}
                  />
                ) : null}
              </g>

              <path d={RA_STAR_PATHS.outerLeftStroke} stroke="#ffffff" strokeWidth="1.2" strokeLinecap="butt" vectorEffect="non-scaling-stroke" />
              <path d={RA_STAR_PATHS.outerRightStroke} stroke="#ffffff" strokeWidth="1.2" strokeLinecap="butt" vectorEffect="non-scaling-stroke" />
              <path d={RA_STAR_PATHS.innerLeft} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.centerOuter} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.centerInner} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_STAR_PATHS.innerRight} fill="#ffffff" fillRule="evenodd" />

              {RA_CENTER_INTERLOCK_DASHES.map(([x1, x2, y], idx) => (
                <line key={idx} x1={x1} y1={y} x2={x2} y2={y} stroke="#ffffff" strokeWidth="1.2" strokeLinecap="butt" vectorEffect="non-scaling-stroke" />
              ))}

              <path d={RA_GLYPHS.R} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_GLYPHS.M} fill="#ffffff" fillRule="evenodd" />

              <path d={activeFillPath} stroke={accentHex} strokeOpacity="0.95" strokeWidth="1.6" style={{ filter: `drop-shadow(0 0 8px ${accentHex})` }} />

              <g key={`burst-${activeSlot}-${playNonce}`}>
                {mode === "nova-burst" || mode === "radial-bloom" || mode === "prism-echo" ? (
                  <path d={activeFillPath} stroke={accentHex} strokeWidth="2.4" style={{ ...originStyle, animation: "raStarWaveOnce 520ms cubic-bezier(0.22,1,0.36,1) forwards" }} />
                ) : null}

                {mode === "radial-bloom" || mode === "prism-echo" ? (
                  <path d={activeFillPath} stroke="#ffffff" strokeWidth="1.6" style={{ ...originStyle, animation: "raStarWaveFastOnce 400ms cubic-bezier(0.22,1,0.36,1) forwards" }} />
                ) : null}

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
                          d={`M ${cx} ${cy - s} C ${cx + s * 0.14} ${cy - s * 0.14}, ${cx + s * 0.14} ${cy - s * 0.14}, ${cx + s} ${cy} C ${cx + s * 0.14} ${cy + s * 0.14}, ${cx + s * 0.14} ${cy + s * 0.14}, ${cx} ${cy + s} C ${cx - s * 0.14} ${cy + s * 0.14}, ${cx - s * 0.14} ${cy + s * 0.14}, ${cx - s} ${cy} C ${cx - s * 0.14} ${cy - s * 0.14}, ${sxVal(cx, s)} ${cy - s * 0.14}, ${cx} ${cy - s} Z`}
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

                {mode === "stiletto-flare" ? (
                  <>
                    <line x1={activeMeta.cx} y1={activeMeta.cy - activeMeta.ry * 1.25} x2={activeMeta.cx} y2={activeMeta.cy + activeMeta.ry * 1.25} stroke="#ffffff" strokeWidth="2" style={{ ...originStyle, animation: "raRayVerticalOnce 460ms ease-out forwards" }} />
                    <line x1={activeMeta.cx - activeMeta.rx * 1.35} y1={activeMeta.cy} x2={activeMeta.cx + activeMeta.rx * 1.35} y2={activeMeta.cy} stroke={accentHex} strokeWidth="1.8" style={{ ...originStyle, animation: "raRayHorizontalOnce 460ms ease-out forwards" }} />
                  </>
                ) : null}
              </g>
            </svg>

            <button
              type="button"
              onClick={() => handleTrigger("c")}
              aria-label="ROOM Center Star"
              className="absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            />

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
                  <LabUniverseGlyph slug={node.slug} iconPngUrl={node.iconPngUrl} isActive={isActive} />
                </button>
              );
            })}
          </div>

          <CyberDashTrack side="right" viewBox={RA_RIGHT_TRACK_VIEWBOX} segments={RA_RIGHT_TRACK_DASHES} />
        </div>
      </div>
    </section>
  );
}

function sxVal(cx: number, s: number): number {
  return cx - s * 0.14;
}

/* ---------- SECTION B: Restored Ornate 5 Shape & Glitter Proposals (from 8dc04b0) ---------- */
function SampleOrnateGlyph({ id }: { id: string }) {
  if (id === "n1") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M7 4h10v16l-5-3-5 3V4Z" />
        <path d="M12 8v4M12 14.5h.01" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "n2") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M5 17c1.5-5.5 5-9.5 11-11l-2.5 4.5 4.5-1.5c-1.5 3.5-4.5 6.5-8 8.5L5 17Z" />
        <circle cx="13.5" cy="10.5" r="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]" fill="none" stroke="currentColor" strokeWidth="1.9">
      <path d="M6 5h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
      <path d="M8 9h6M8 12h4" strokeLinecap="round" />
      <circle cx="15.5" cy="15.5" r="2" />
    </svg>
  );
}

function OrnateStarEmblem({
  variant = "star",
  active,
  accentHex,
  glitterDensity,
  className = "",
}: {
  variant?: "star" | "diamond" | "crest";
  active: boolean;
  accentHex: string;
  glitterDensity: GlitterDensity;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gradBgId = `orn-bg-${uid}`;
  const gradRimId = `orn-rim-${uid}`;
  const gradSheenId = `orn-sheen-${uid}`;
  const clipId = `orn-clip-${uid}`;

  const mainPath =
    variant === "diamond"
      ? "M50 4 L96 50 L50 96 L4 50 Z"
      : variant === "crest"
        ? "M50 3 L64 16 L84 16 L84 36 L97 50 L84 64 L84 84 L64 84 L50 97 L36 84 L16 84 L16 64 L3 50 L16 36 L16 16 L36 16 Z"
        : "M50 3 C52 38, 62 48, 97 50 C62 52, 52 62, 50 97 C48 62, 38 52, 3 50 C38 48, 48 38, 50 3 Z";

  const innerFiligreePath =
    variant === "diamond"
      ? "M50 13 L87 50 L50 87 L13 50 Z"
      : variant === "crest"
        ? "M50 12 L61 23 L77 23 L77 39 L88 50 L77 61 L77 77 L61 77 L50 88 L39 77 L23 77 L23 61 L12 50 L23 39 L23 23 L39 23 Z"
        : "M50 12 C52 40, 60 48, 88 50 C60 52, 52 60, 50 88 C48 60, 40 52, 12 50 C40 48, 48 40, 50 12 Z";

  const specks = glitterDensity === "rich" ? [...ORNATE_SPECKS_BASE, ...ORNATE_SPECKS_EXTRA] : ORNATE_SPECKS_BASE;

  return (
    <svg viewBox="0 0 100 100" className={`pointer-events-none ${className}`} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={gradBgId} cx="38%" cy="34%" r="72%">
          <stop offset="0%" stopColor={active ? "#ffffff" : "#e2e8f0"} stopOpacity={active ? "0.96" : "0.24"} />
          <stop offset="36%" stopColor={active ? "#e2e8f0" : "#94a3b8"} stopOpacity={active ? "0.78" : "0.14"} />
          <stop offset="72%" stopColor={accentHex} stopOpacity={active ? "0.86" : "0.18"} />
          <stop offset="100%" stopColor={active ? hexToRgba(accentHex, 0.95) : "#1e293b"} stopOpacity={active ? "0.98" : "0.42"} />
        </radialGradient>
        <linearGradient id={gradRimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={active ? "1" : "0.65"} />
          <stop offset="45%" stopColor="#cbd5e1" stopOpacity={active ? "0.95" : "0.4"} />
          <stop offset="75%" stopColor={accentHex} stopOpacity={active ? "0.95" : "0.35"} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={active ? "1" : "0.55"} />
        </linearGradient>
        <linearGradient id={gradSheenId} x1="18%" y1="8%" x2="72%" y2="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={active ? "0.58" : "0.18"} />
          <stop offset="48%" stopColor="#f1f5f9" stopOpacity={active ? "0.16" : "0.04"} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={mainPath} />
        </clipPath>
      </defs>

      <path d={mainPath} fill={`url(#${gradBgId})`} />
      <g clipPath={`url(#${clipId})`}>
        <circle cx="50" cy="50" r="25" fill={active ? hexToRgba(accentHex, 0.34) : "rgba(10,12,22,0.45)"} />
        <polygon points="0,0 100,0 52,54 0,68" fill={`url(#${gradSheenId})`} />
        {specks.map((sp, i) => {
          const op = active ? sp.o : sp.o * 0.38;
          if (sp.star) {
            const s = sp.r * 2.1;
            return (
              <path
                key={i}
                d={`M ${sp.x} ${sp.y - s} C ${sp.x + s * 0.15} ${sp.y - s * 0.15}, ${sp.x + s * 0.15} ${sp.y - s * 0.15}, ${sp.x + s} ${sp.y} C ${sp.x + s * 0.15} ${sp.y + s * 0.15}, ${sp.x + s * 0.15} ${sp.y + s * 0.15}, ${sp.x} ${sp.y + s} C ${sp.x - s * 0.15} ${sp.y + s * 0.15}, ${sp.x - s * 0.15} ${sp.y + s * 0.15}, ${sp.x - s} ${sp.y} C ${sp.x - s * 0.15} ${sp.y - s * 0.15}, ${sp.x - s * 0.15} ${sp.y - s * 0.15}, ${sp.x} ${sp.y - s} Z`}
                fill="#ffffff"
                fillOpacity={op}
              />
            );
          }
          return <circle key={i} cx={sp.x} cy={sp.y} r={sp.r} fill={i % 3 === 0 ? "#ffffff" : "#e2e8f0"} fillOpacity={op} />;
        })}
        <path d={innerFiligreePath} stroke="#ffffff" strokeOpacity={active ? "0.72" : "0.3"} strokeWidth="0.85" />
        <path d="M50 10 L50 22 M50 78 L50 90 M10 50 L22 50 M78 50 L90 50" stroke="#ffffff" strokeOpacity={active ? "0.85" : "0.35"} strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="50" cy="24" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />
        <circle cx="50" cy="76" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />
        <circle cx="24" cy="50" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />
        <circle cx="76" cy="50" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />
      </g>
      <path d={mainPath} stroke={`url(#${gradRimId})`} strokeWidth={active ? "2" : "1.25"} />
    </svg>
  );
}

function OrnateProposalCard({
  index,
  title,
  badge,
  motionSummary,
  accentHex,
  accentSoft,
  children,
}: {
  index: number;
  title: string;
  badge: string;
  motionSummary: string;
  accentHex: string;
  accentSoft: string;
  children: (props: { selectedId: string; playNonce: number; onSelect: (id: string) => void }) => React.ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<string>("n3");
  const [playNonce, setPlayNonce] = useState<number>(1);
  const [isSettled, setIsSettled] = useState<boolean>(true);

  const triggerAnimation = useCallback((id: string) => {
    setSelectedId(id);
    setPlayNonce((n) => n + 1);
    setIsSettled(false);
  }, []);

  useEffect(() => {
    if (isSettled) return;
    const t = window.setTimeout(() => setIsSettled(true), 560);
    return () => window.clearTimeout(t);
  }, [isSettled, playNonce]);

  const activeNode = ORNATE_STAGE_NODES.find((n) => n.id === selectedId) ?? ORNATE_STAGE_NODES[0]!;

  return (
    <section className="rounded-3xl border border-white/12 bg-[#0b0a14]/90 p-5 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div dir="rtl" className="text-right">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase" style={{ backgroundColor: accentSoft, color: accentHex }}>
              شكل #{index} · {badge}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                isSettled
                  ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-400/40 bg-amber-500/15 text-amber-200"
              }`}
            >
              {isSettled ? "ثابت تماماً (0% حركة)" : "جاري تنفيذ أنيميشن الضغط..."}
            </span>
          </div>
          <h2 className="mt-2 text-lg font-bold text-white">{title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-white/65">{motionSummary}</p>
        </div>

        <button
          type="button"
          onClick={() => triggerAnimation(selectedId)}
          className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:border-white/35 hover:bg-white/10"
        >
          إعادة الكليك ↻
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="flex min-h-[168px] items-center justify-center rounded-2xl border border-white/10 bg-[#05040a] px-4 py-7">
          {children({ selectedId, playNonce, onSelect: triggerAnimation })}
        </div>

        <div dir="rtl" className="space-y-2 rounded-2xl border border-white/10 bg-black/35 p-4 text-right">
          <p className="text-[11px] font-semibold tracking-wider text-white/50">{activeNode.subtitle}</p>
          <p className="text-base font-bold text-white">{activeNode.label}</p>
          <p className="text-xs leading-relaxed text-white/70">{activeNode.description}</p>
        </div>
      </div>
    </section>
  );
}

export function AnimationsLabClient() {
  const [customHex, setCustomHex] = useState<string>(ACCENT_PRESETS[0].hex);
  const [glitterDensity, setGlitterDensity] = useState<GlitterDensity>("rich");
  const [activeCategory, setActiveCategory] = useState<LabIconCategory>("stars");
  const [sectionFilter, setSectionFilter] = useState<StarFilterOption>("all");
  const [selectedShape, setSelectedShape] = useState<UniverseShapeOption>("all");
  const [nodes, setNodes] = useState<LabUniverseNode[]>([
    { id: "d1", slug: "cars", name: "Cars", iconPngUrl: null },
    { id: "d2", slug: "gaming", name: "Gaming", iconPngUrl: null },
    { id: "d3", slug: "anime", name: "Anime", iconPngUrl: null },
  ]);
  const [shapeUniverses, setShapeUniverses] = useState<LabShapeUniverseItem[]>([
    {
      id: "d1",
      slug: "cars",
      name: "GARAGE & CARS",
      tagline: "سيارات السباق والديكور الحديدي",
      accentHex: "#d92323",
      iconPngUrl: null,
    },
    {
      id: "d2",
      slug: "gaming",
      name: "GAMING ARENA",
      tagline: "سيت أب الجيمنج وإضاءة النيون",
      accentHex: "#6366f1",
      iconPngUrl: null,
    },
    {
      id: "d3",
      slug: "anime",
      name: "ANIME REALM",
      tagline: "الأنمي والمقتنيات النادرة",
      accentHex: "#c94b99",
      iconPngUrl: null,
    },
  ]);

  // Sync URL query params (?category=stars|universe-shapes, ?filter=..., ?shape=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    const filter = params.get("filter");
    const shape = params.get("shape");
    if (cat === "universe-shapes" || cat === "stars") {
      setActiveCategory(cat);
    }
    if (
      filter === "all" ||
      filter === "morphed" ||
      filter === "ra-exact" ||
      filter === "ornate-shapes"
    ) {
      setSectionFilter(filter);
    }
    if (
      shape === "all" ||
      shape === "abyss-rift" ||
      shape === "cosmic-vortex-rift" ||
      shape === "singularity-tunnel" ||
      shape === "horizon-slash" ||
      shape === "void-eclipse"
    ) {
      setSelectedShape(shape);
      if (cat !== "stars") {
        setActiveCategory("universe-shapes");
      }
    }
  }, []);

  const syncLabUrl = useCallback(
    (nextCat: LabIconCategory, nextFilter: StarFilterOption, nextShape: UniverseShapeOption) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      url.searchParams.set("category", nextCat === "transitions" ? "stars" : nextCat);
      if (nextCat === "stars") {
        url.searchParams.set("filter", nextFilter);
        url.searchParams.delete("shape");
      } else if (nextCat === "universe-shapes") {
        url.searchParams.set("shape", nextShape);
        url.searchParams.delete("filter");
      }
      window.history.replaceState(null, "", url.toString());
    },
    []
  );

  useEffect(() => {
    const cached = getCachedOrganizerUniverses();
    if (cached && cached.length > 0) {
      setNodes(cached.map((u) => ({ id: u.id, slug: u.slug, name: u.name, iconPngUrl: u.iconPngUrl })));
      setShapeUniverses(
        cached.map((u) => ({
          id: u.id,
          slug: u.slug,
          name: u.name,
          tagline: u.tagline,
          accentHex: u.accentColor || "#8b6eff",
          iconPngUrl: u.iconPngUrl,
        }))
      );
    }
    let active = true;
    (async () => {
      try {
        const resolved = await fetchResolvedUniversesForStorefront();
        if (active && resolved.length > 0) {
          setNodes(resolved.map((u) => ({ id: u.id, slug: u.slug, name: u.name, iconPngUrl: u.iconPngUrl })));
          setShapeUniverses(
            resolved.map((u) => ({
              id: u.id,
              slug: u.slug,
              name: u.name,
              tagline: u.tagline,
              accentHex: u.accentColor || "#8b6eff",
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

  const accentSoft = hexToRgba(customHex, 0.28);

  return (
    <div className="min-h-screen bg-[#040308] text-white">
      <style jsx global>{`
        @keyframes raFillFadeOnce { 0% { opacity: 0; } 100% { opacity: 1; } }
        @keyframes raFillBloomOnce { 0% { transform: scale(0.28); opacity: 0; } 70% { transform: scale(1.03); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes raStarWaveOnce { 0% { transform: scale(1); opacity: 0.95; } 100% { transform: scale(1.62); opacity: 0; } }
        @keyframes raStarWaveFastOnce { 0% { transform: scale(0.92); opacity: 0.9; } 100% { transform: scale(1.38); opacity: 0; } }
        @keyframes raSparkFlyOnce { 0% { transform: translate(0, 0) scale(0.4); opacity: 1; } 50% { opacity: 1; } 100% { transform: translate(var(--tx), var(--ty)) scale(1.1); opacity: 0; } }
        @keyframes raRayVerticalOnce { 0% { transform: scaleY(0.2); opacity: 1; } 65% { transform: scaleY(1.1); opacity: 0.9; } 100% { transform: scaleY(1.3); opacity: 0; } }
        @keyframes raRayHorizontalOnce { 0% { transform: scaleX(0.2); opacity: 1; } 65% { transform: scaleX(1.1); opacity: 0.9; } 100% { transform: scaleX(1.3); opacity: 0; } }
        @keyframes raSheenSweepOnce { 0% { transform: translateX(-80px) rotate(24deg); opacity: 0; } 35% { opacity: 0.9; } 100% { transform: translateX(130px) rotate(24deg); opacity: 0; } }
        @keyframes labPopOnce { 0% { transform: scale(0.86); } 55% { transform: scale(1.08); } 100% { transform: scale(1); } }
        @keyframes labShockwaveOnce { 0% { transform: scale(0.75); opacity: 0.95; } 100% { transform: scale(1.58); opacity: 0; } }
        @keyframes labStarRotateSnap { 0% { transform: rotate(-45deg) scale(0.72); opacity: 0.25; } 65% { transform: rotate(4deg) scale(1.04); opacity: 1; } 100% { transform: rotate(0deg) scale(1); opacity: 1; } }
        @keyframes labTracePerimeterOnce { 0% { stroke-dashoffset: 260; opacity: 0.2; } 100% { stroke-dashoffset: 0; opacity: 1; } }
        @keyframes labBracketLockOnce { 0% { transform: scale(1.28); opacity: 0.15; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes labPrismSweepOnce { 0% { transform: translateX(-120%) rotate(25deg); opacity: 0; } 35% { opacity: 0.85; } 100% { transform: translateX(150%) rotate(25deg); opacity: 0; } }
        @keyframes labCornerBurstOnce { 0% { transform: scale(0.45); opacity: 0.95; } 100% { transform: scale(1.16); opacity: 1; } }
        @keyframes raRingPopOnce { 0% { transform: scale(0.76); opacity: 0; } 70% { transform: scale(1.03); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes labNeedleFlareOnce { 0% { transform: scaleY(0.55); opacity: 0.3; } 60% { transform: scaleY(1.12); opacity: 1; } 100% { transform: scaleY(1); opacity: 1; } }
        @keyframes labReticleClampOnce { 0% { transform: scale(1.36); opacity: 0.1; } 65% { transform: scale(0.95); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
      `}</style>

      {/* Unified 3-Icon Category Header with Clear Sub-Options */}
      <LabCategoryHeader
        currentPage="lab"
        defaultCategory={activeCategory}
        activeStarFilter={sectionFilter}
        activeShapeFilter={selectedShape}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          syncLabUrl(cat, sectionFilter, selectedShape);
        }}
        onSelectStarFilter={(f) => {
          setActiveCategory("stars");
          setSectionFilter(f);
          syncLabUrl("stars", f, selectedShape);
        }}
        onSelectShapeFilter={(s) => {
          setActiveCategory("universe-shapes");
          setSelectedShape(s);
          syncLabUrl("universe-shapes", sectionFilter, s);
        }}
      />

      {/* Star Lab Color & Glitter Controls Bar (Shown under Stars Category) */}
      {activeCategory === "stars" ? (
        <header className="border-b border-white/10 bg-[#090812]/80 px-4 py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div dir="rtl" className="text-right">
              <h1 className="text-base font-bold tracking-tight sm:text-lg">
                مختبر النجوم الكامل: النجمة المتحولة الجديدة + 5 تجارب RA.ai + 5 أشكال مزخرفة بالجليتار
              </h1>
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
                    <span className="h-2.5 w-2.5 rounded-full border border-white/40" style={{ backgroundColor: item.hex }} />
                    {item.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setGlitterDensity((d) => (d === "rich" ? "medium" : "rich"))}
                className="rounded-xl border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:border-white/40"
              >
                كثافة الجليتار: {glitterDensity === "rich" ? "عالية ✨" : "متوسطة"}
              </button>
            </div>
          </div>
        </header>
      ) : null}

      <main className="space-y-4 py-4">
        {activeCategory === "universe-shapes" ? (
          <UniverseShapesLabSection
            universes={shapeUniverses}
            selectedShape={selectedShape}
            onSelectShape={(s) => {
              setSelectedShape(s);
              syncLabUrl("universe-shapes", sectionFilter, s);
            }}
          />
        ) : (
          <>
            {/* FEATURED: New Morphed RA.ai Star Design (Variable Rim + 4 Spurs + Dark Cosmic Interior + Always-Silver Ring + Dash Track Tint) */}
            {sectionFilter === "all" || sectionFilter === "morphed" ? (
              <MorphedHeaderExperiment
                nodes={nodes}
                accentHex={customHex}
                glitterDensity={glitterDensity}
              />
            ) : null}

            {/* SECTION A: Exact RA.ai 5-Star Header Experiments */}
            {sectionFilter === "all" || sectionFilter === "ra-exact"
              ? RA_PROPOSALS.map((prop) => (
                  <ExactStarHeaderExperiment
                    key={`ra-${prop.index}`}
                    nodes={nodes}
                    mode={prop.mode}
                    accentHex={customHex}
                    glitterDensity={glitterDensity}
                    badge={prop.badge}
                    index={prop.index}
                    title={prop.title}
                    summary={prop.summary}
                  />
                ))
              : null}

            {/* SECTION B: Restored Ornate 5 Shape Experiments (from 8dc04b0) */}
            {sectionFilter === "all" || sectionFilter === "ornate-shapes" ? (
          <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6 pb-12">
            <div dir="rtl" className="border-t border-white/15 pt-6 text-right">
              <h2 className="text-lg font-bold text-white/90">
                الـ 5 تجارب المستعادة للأشكال المميزة والجليتار والتطعيمات الفضية
              </h2>
            </div>

            <OrnateProposalCard
              index={1}
              title="اقتراح 1: النجمة الماسية بالجليتار والتطعيم الفضي (Genshin Starburst Nova)"
              badge="مُستعاد"
              motionSummary="موجة ضوئية نجمية تتسع وتتلاشى مرة واحدة مع دوران النجمة الخارجية 45° لتستقر بدون حركة."
              accentHex={customHex}
              accentSoft={accentSoft}
            >
              {({ selectedId, playNonce, onSelect }) => (
                <div className="flex items-center gap-5 sm:gap-9">
                  {ORNATE_STAGE_NODES.map((node) => {
                    const active = selectedId === node.id;
                    return (
                      <button key={node.id} type="button" onClick={() => onSelect(node.id)} aria-label={node.label} className="group relative flex h-28 w-28 items-center justify-center focus:outline-none">
                        {active ? (
                          <span key={`w-${playNonce}`} style={{ animation: "labShockwaveOnce 520ms cubic-bezier(0.22,1,0.36,1) forwards" }} className="pointer-events-none absolute inset-1">
                            <svg viewBox="0 0 100 100" className="h-full w-full" fill="none"><path d="M50 3 C52 38, 62 48, 97 50 C62 52, 52 62, 50 97 C48 62, 38 52, 3 50 C38 48, 48 38, 50 3 Z" stroke={customHex} strokeWidth="2" /></svg>
                          </span>
                        ) : null}
                        {active ? (
                          <span key={`h-${playNonce}`} style={{ animation: "labStarRotateSnap 460ms cubic-bezier(0.22,1,0.36,1) forwards", filter: `drop-shadow(0 0 14px ${customHex})` }} className="pointer-events-none absolute inset-1">
                            <svg viewBox="0 0 100 100" className="h-full w-full opacity-90" fill="none"><path d="M50 3 C52 38, 62 48, 97 50 C62 52, 52 62, 50 97 C48 62, 38 52, 3 50 C38 48, 48 38, 50 3 Z" stroke="#ffffff" strokeWidth="1.3" /></svg>
                          </span>
                        ) : null}
                        <span key={active ? `b-${playNonce}` : "i"} style={active ? { animation: "labPopOnce 380ms ease-out forwards" } : undefined} className="relative z-10 flex h-20 w-20 items-center justify-center text-white">
                          <OrnateStarEmblem variant="star" active={active} accentHex={customHex} glitterDensity={glitterDensity} className="absolute inset-0 h-full w-full" />
                          <span className="relative z-10"><SampleOrnateGlyph id={node.id} /></span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </OrnateProposalCard>

            <OrnateProposalCard
              index={2}
              title="اقتراح 2: الختم الملكي المطعّم بالفضة ورسم المحيط (Astral Seal Crest)"
              badge="مُستعاد"
              motionSummary="يُرسم خط النجمة حول الإطار وتنطبق 4 زوايا تثبيت للداخل ثم تسكن."
              accentHex={customHex}
              accentSoft={accentSoft}
            >
              {({ selectedId, playNonce, onSelect }) => (
                <div className="flex items-center gap-5 sm:gap-9">
                  {ORNATE_STAGE_NODES.map((node) => {
                    const active = selectedId === node.id;
                    return (
                      <button key={node.id} type="button" onClick={() => onSelect(node.id)} aria-label={node.label} className="group relative flex h-28 w-28 items-center justify-center focus:outline-none">
                        {active ? (
                          <span key={`t-${playNonce}`} className="pointer-events-none absolute inset-1" style={{ filter: `drop-shadow(0 0 12px ${customHex})` }}>
                            <svg viewBox="0 0 100 100" className="h-full w-full" fill="none"><path d="M50 3 C52 38, 62 48, 97 50 C62 52, 52 62, 50 97 C48 62, 38 52, 3 50 C38 48, 48 38, 50 3 Z" stroke={customHex} strokeWidth="2.2" strokeDasharray="260" style={{ animation: "labTracePerimeterOnce 480ms ease-out forwards" }} /></svg>
                          </span>
                        ) : null}
                        {active ? (
                          <span key={`l-${playNonce}`} style={{ animation: "labBracketLockOnce 360ms ease-out forwards" }} className="pointer-events-none absolute inset-2">
                            <svg viewBox="0 0 100 100" className="h-full w-full" fill="none"><path d="M20 30 L20 20 L30 20 M70 20 L80 20 L80 30 M80 70 L80 80 L70 80 M30 80 L20 80 L20 70" stroke="#ffffff" strokeWidth="2" /></svg>
                          </span>
                        ) : null}
                        <span key={active ? `c-${playNonce}` : "i"} style={active ? { animation: "labPopOnce 380ms ease-out forwards" } : undefined} className="relative z-10 flex h-20 w-20 items-center justify-center text-white">
                          <OrnateStarEmblem variant="crest" active={active} accentHex={customHex} glitterDensity={glitterDensity} className="absolute inset-0 h-full w-full" />
                          <span className="relative z-10"><SampleOrnateGlyph id={node.id} /></span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </OrnateProposalCard>

            <OrnateProposalCard
              index={3}
              title="اقتراح 3: المعين الكريستالي بالجليتار ومسحة البريق (Crystalline Prism)"
              badge="مُستعاد"
              motionSummary="معين مطعّم يمر عبره لمعان ضوئي مائل مرة واحدة مع بروز 4 نقاط زوايا وتوقفها."
              accentHex={customHex}
              accentSoft={accentSoft}
            >
              {({ selectedId, playNonce, onSelect }) => (
                <div className="flex items-center gap-6 sm:gap-10">
                  {ORNATE_STAGE_NODES.map((node) => {
                    const active = selectedId === node.id;
                    return (
                      <button key={node.id} type="button" onClick={() => onSelect(node.id)} aria-label={node.label} className="group relative flex h-24 w-24 items-center justify-center focus:outline-none">
                        {active ? (
                          <span key={`cr-${playNonce}`} style={{ animation: "labCornerBurstOnce 420ms ease-out forwards" }} className="pointer-events-none absolute -inset-1">
                            <svg viewBox="0 0 100 100" className="h-full w-full" fill="#ffffff"><circle cx="14" cy="14" r="2.2" /><circle cx="86" cy="14" r="2.2" /><circle cx="14" cy="86" r="2.2" /><circle cx="86" cy="86" r="2.2" /></svg>
                          </span>
                        ) : null}
                        <span key={active ? `p-${playNonce}` : "i"} style={{ animation: active ? "labPopOnce 380ms ease-out forwards" : undefined, filter: active ? `drop-shadow(0 0 16px ${accentSoft})` : undefined }} className="relative flex h-20 w-20 items-center justify-center overflow-hidden text-white">
                          <OrnateStarEmblem variant="diamond" active={active} accentHex={customHex} glitterDensity={glitterDensity} className="absolute inset-0 h-full w-full" />
                          {active ? <span key={`sh-${playNonce}`} style={{ animation: "labPrismSweepOnce 520ms ease-out forwards" }} className="pointer-events-none absolute inset-y-0 w-7 bg-gradient-to-r from-transparent via-white/80 to-transparent" /> : null}
                          <span className="relative z-10"><SampleOrnateGlyph id={node.id} /></span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </OrnateProposalCard>

            <OrnateProposalCard
              index={4}
              title="اقتراح 4: نجوم متصلة على خط الأفق (Constellation Bridge)"
              badge="مُستعاد"
              motionSummary="إشعاع إبرة عمودية واحد على خط الأفق مع امتلاء فضي-مجلتر عند التحديد."
              accentHex={customHex}
              accentSoft={accentSoft}
            >
              {({ selectedId, playNonce, onSelect }) => (
                <div className="relative flex w-full max-w-md items-center justify-between px-4">
                  <div className="pointer-events-none absolute left-4 right-4 top-1/2 h-[1px] -translate-y-1/2 bg-white/30" />
                  {ORNATE_STAGE_NODES.map((node) => {
                    const active = selectedId === node.id;
                    return (
                      <button key={node.id} type="button" onClick={() => onSelect(node.id)} aria-label={node.label} className="group relative z-10 flex h-28 w-28 items-center justify-center focus:outline-none">
                        {active ? <span key={`nd-${playNonce}`} style={{ animation: "labNeedleFlareOnce 440ms ease-out forwards" }} className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-gradient-to-b from-transparent via-white to-transparent" /> : null}
                        <span key={active ? `st-${playNonce}` : "i"} style={active ? { animation: "labPopOnce 380ms ease-out forwards", filter: `drop-shadow(0 0 12px ${customHex})` } : undefined} className="relative flex h-22 w-22 items-center justify-center text-white">
                          <OrnateStarEmblem variant="star" active={active} accentHex={customHex} glitterDensity={glitterDensity} className="absolute inset-0 h-full w-full" />
                          <span className="relative z-10"><SampleOrnateGlyph id={node.id} /></span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </OrnateProposalCard>

            <OrnateProposalCard
              index={5}
              title="اقتراح 5: التصويب التكتيكي السريع (Tactical Glitter Lock)"
              badge="مُستعاد"
              motionSummary="أقواس تصويب تنكمش لتمسك النجمة المجلترة مع ومضة حلقية واحدة وخط إضاءة سفلي ثابت."
              accentHex={customHex}
              accentSoft={accentSoft}
            >
              {({ selectedId, playNonce, onSelect }) => (
                <div className="flex items-center gap-6 sm:gap-10">
                  {ORNATE_STAGE_NODES.map((node) => {
                    const active = selectedId === node.id;
                    return (
                      <button key={node.id} type="button" onClick={() => onSelect(node.id)} aria-label={node.label} className="group relative flex h-28 w-28 flex-col items-center justify-center focus:outline-none">
                        {active ? <span key={`rg-${playNonce}`} style={{ animation: "labShockwaveOnce 420ms ease-out forwards", borderColor: customHex }} className="pointer-events-none absolute inset-2 rounded-full border" /> : null}
                        {active ? (
                          <span key={`cl-${playNonce}`} style={{ animation: "labReticleClampOnce 340ms ease-out forwards" }} className="pointer-events-none absolute inset-1">
                            <svg viewBox="0 0 100 100" className="h-full w-full" fill="none"><path d="M16 32 L16 16 L32 16 M68 16 L84 16 L84 32 M84 68 L84 84 L68 84 M32 84 L16 84 L16 68" stroke="#ffffff" strokeWidth="2.2" /></svg>
                          </span>
                        ) : null}
                        <span className="relative z-10 flex h-20 w-20 items-center justify-center text-white">
                          <OrnateStarEmblem variant="star" active={active} accentHex={customHex} glitterDensity={glitterDensity} className="absolute inset-0 h-full w-full" />
                          <span className="relative z-10"><SampleOrnateGlyph id={node.id} /></span>
                        </span>
                        <span className={`mt-1 h-[2px] rounded-full transition-all duration-200 ${active ? "w-10 opacity-100" : "w-0 opacity-0"}`} style={{ backgroundColor: customHex }} />
                      </button>
                    );
                  })}
                </div>
              )}
            </OrnateProposalCard>
          </div>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
