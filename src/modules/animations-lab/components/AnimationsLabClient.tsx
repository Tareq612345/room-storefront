/**
 * @file src/modules/animations-lab/components/AnimationsLabClient.tsx
 * @purpose Isolated Interactive UI & One-Shot Animation Playground (/lab/):
 *   5 Genshin-inspired / ROOM-styled shape + click-transition proposals with silver-white + custom-color glitter gradients,
 *   metallic filigree inlays, and zero idle movement after settling.
 */

"use client";

import { useCallback, useEffect, useId, useState } from "react";

interface LabNode {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  completed?: boolean;
}

const LAB_NODES: LabNode[] = [
  {
    id: "n1",
    label: "Cars Universe",
    subtitle: "Stage I · High-Octane Garage",
    description:
      "شارة غير نشطة بخلفية فضية مطفية خفيفة وتطعيمات هادئة — وعند الضغط تتلوّن بتدرجك المختار مع الجليتار وتثبت بدون حركة.",
    completed: false,
  },
  {
    id: "n2",
    label: "Gaming Arena",
    subtitle: "Stage II · Tactical Setup",
    description:
      "أيقونة متوسطة بهوية الألعاب — انتقال ناعم لمرة واحدة مع لمعان فضي-أبيض داخلي وتطعيمات هندسية ثم سكون كامل.",
    completed: true,
  },
  {
    id: "n3",
    label: "Anime Vault",
    subtitle: "Stage III · Celestial Archive",
    description:
      "مطابقة لروح الصورة المرفوعة: مساحة داخلية غنية بتدرج اللون مع الأبيض الفضي، حبيبات جليتار ثابتة، وتطعيمات معدنية دقيقة.",
    completed: true,
  },
];

const ACCENTS = [
  { id: "violet", label: "Genshin Violet", hex: "#8b6eff" },
  { id: "cyan", label: "Cryo Cyan", hex: "#4dd9e8" },
  { id: "rose", label: "Crimson Rose", hex: "#ec4899" },
  { id: "gold", label: "Imperial Gold", hex: "#eab308" },
  { id: "emerald", label: "Jade Emerald", hex: "#10b981" },
  { id: "silver", label: "Pure Silver", hex: "#cbd5e1" },
] as const;

type GlitterDensity = "medium" | "rich";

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

// Deterministic static stardust / glitter micro-speckles inside 0..100 star space (zero animation)
const GLITTER_SPECKS: ReadonlyArray<{ x: number; y: number; r: number; o: number; star?: boolean }> = [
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
  { x: 41, y: 46, r: 0.55, o: 0.7 },
  { x: 60, y: 45, r: 0.6, o: 0.75 },
  { x: 48, y: 71, r: 0.6, o: 0.72 },
  { x: 52, y: 18, r: 0.75, o: 0.85 },
];

const EXTRA_GLITTER_SPECKS: ReadonlyArray<{ x: number; y: number; r: number; o: number; star?: boolean }> = [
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
  { x: 26, y: 48, r: 0.55, o: 0.78 },
  { x: 74, y: 52, r: 0.55, o: 0.78 },
];

function SampleNodeGlyph({ id }: { id: string }) {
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

function CompletedTick({ accentHex }: { accentHex: string }) {
  return (
    <span
      className="pointer-events-none absolute -bottom-1 -right-1 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-white/70 bg-[#141a24] text-[10px] font-bold shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
      style={{ color: accentHex }}
      aria-hidden="true"
    >
      ✓
    </span>
  );
}

/**
 * Rich Genshin-inspired crystal interior:
 * - Iridescent radial + diagonal gradient blending Silver-White & chosen Accent Color
 * - Crisp upper-facet pearlescent shine
 * - Static glitter stardust & 4-point micro-sparkles clipped cleanly inside
 * - Silver-white metallic filigree inlays (inner border, 4-point corner flourishes, axial pins)
 */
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
  const gradBgId = `bg-${uid}`;
  const gradRimId = `rim-${uid}`;
  const gradSheenId = `sheen-${uid}`;
  const clipId = `clip-${uid}`;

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

  const specks =
    glitterDensity === "rich"
      ? [...GLITTER_SPECKS, ...EXTRA_GLITTER_SPECKS]
      : GLITTER_SPECKS;

  return (
    <svg
      viewBox="0 0 100 100"
      className={`pointer-events-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {/* Main Gradient: Silver-white core blending seamlessly with the user's chosen hue */}
        <radialGradient id={gradBgId} cx="38%" cy="34%" r="72%">
          <stop
            offset="0%"
            stopColor={active ? "#ffffff" : "#e2e8f0"}
            stopOpacity={active ? "0.96" : "0.24"}
          />
          <stop
            offset="36%"
            stopColor={active ? "#e2e8f0" : "#94a3b8"}
            stopOpacity={active ? "0.78" : "0.14"}
          />
          <stop
            offset="72%"
            stopColor={accentHex}
            stopOpacity={active ? "0.86" : "0.18"}
          />
          <stop
            offset="100%"
            stopColor={active ? hexToRgba(accentHex, 0.95) : "#1e293b"}
            stopOpacity={active ? "0.98" : "0.42"}
          />
        </radialGradient>

        {/* Metallic Silver-White Outer Rim */}
        <linearGradient id={gradRimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={active ? "1" : "0.65"} />
          <stop offset="45%" stopColor="#cbd5e1" stopOpacity={active ? "0.95" : "0.4"} />
          <stop offset="75%" stopColor={accentHex} stopOpacity={active ? "0.95" : "0.35"} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={active ? "1" : "0.55"} />
        </linearGradient>

        {/* Upper facet pearlescent gloss */}
        <linearGradient id={gradSheenId} x1="18%" y1="8%" x2="72%" y2="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={active ? "0.58" : "0.18"} />
          <stop offset="48%" stopColor="#f1f5f9" stopOpacity={active ? "0.16" : "0.04"} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <clipPath id={clipId}>
          <path d={mainPath} />
        </clipPath>
      </defs>

      {/* Base gradient fill */}
      <path d={mainPath} fill={`url(#${gradBgId})`} />

      {/* Clipped interior: Facet gloss + static glitter sparkles + ornamental silver filigree */}
      <g clipPath={`url(#${clipId})`}>
        {/* Translucent dark jewel vignette around icon center for high icon contrast */}
        <circle
          cx="50"
          cy="50"
          r="25"
          fill={active ? hexToRgba(accentHex, 0.34) : "rgba(10, 12, 22, 0.45)"}
        />

        {/* Upper diagonal glass/silver gleam */}
        <polygon points="0,0 100,0 52,54 0,68" fill={`url(#${gradSheenId})`} />

        {/* Static Glitter Stardust Layer */}
        {specks.map((sp, i) => {
          const opacity = active ? sp.o : sp.o * 0.38;
          if (sp.star) {
            const s = sp.r * 2.1;
            return (
              <path
                key={i}
                d={`M ${sp.x} ${sp.y - s} C ${sp.x + s * 0.15} ${sp.y - s * 0.15}, ${sp.x + s * 0.15} ${sp.y - s * 0.15}, ${sp.x + s} ${sp.y} C ${sp.x + s * 0.15} ${sp.y + s * 0.15}, ${sp.x + s * 0.15} ${sp.y + s * 0.15}, ${sp.x} ${sp.y + s} C ${sp.x - s * 0.15} ${sp.y + s * 0.15}, ${sp.x - s * 0.15} ${sp.y + s * 0.15}, ${sp.x - s} ${sp.y} C ${sp.x - s * 0.15} ${sp.y - s * 0.15}, ${sp.x - s * 0.15} ${sp.y - s * 0.15}, ${sp.x} ${sp.y - s} Z`}
                fill="#ffffff"
                fillOpacity={opacity}
              />
            );
          }
          return (
            <circle
              key={i}
              cx={sp.x}
              cy={sp.y}
              r={sp.r}
              fill={i % 3 === 0 ? "#ffffff" : "#e2e8f0"}
              fillOpacity={opacity}
            />
          );
        })}

        {/* Ornate Silver-White Filigree Inlays (تطعيمات) */}
        <path
          d={innerFiligreePath}
          stroke="#ffffff"
          strokeOpacity={active ? "0.72" : "0.3"}
          strokeWidth="0.85"
        />

        {/* Subtle geometric filigree crosshairs & corner pearl studs */}
        <path
          d="M50 10 L50 22 M50 78 L50 90 M10 50 L22 50 M78 50 L90 50"
          stroke="#ffffff"
          strokeOpacity={active ? "0.85" : "0.35"}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="50" cy="24" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />
        <circle cx="50" cy="76" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />
        <circle cx="24" cy="50" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />
        <circle cx="76" cy="50" r="1.4" fill="#ffffff" fillOpacity={active ? "0.95" : "0.4"} />

        {/* Subtle curved diagonal filigree arcs framing center medallion */}
        <path
          d="M35 35 Q50 28 65 35 M35 65 Q50 72 65 65 M35 35 Q28 50 35 65 M65 35 Q72 50 65 65"
          stroke="#f8fafc"
          strokeOpacity={active ? "0.48" : "0.18"}
          strokeWidth="0.7"
          strokeDasharray="2.5 2"
        />
      </g>

      {/* Crisp Outer Silver-White + Accent Bevel Rim */}
      <path
        d={mainPath}
        stroke={`url(#${gradRimId})`}
        strokeWidth={active ? "2" : "1.25"}
      />
    </svg>
  );
}

function StarOutlineRing({
  stroke,
  strokeWidth = 1.6,
  className = "",
  strokeDasharray,
  pathStyle,
}: {
  stroke: string;
  strokeWidth?: number;
  className?: string;
  strokeDasharray?: string;
  pathStyle?: React.CSSProperties;
}) {
  return (
    <svg viewBox="0 0 100 100" className={`pointer-events-none ${className}`} fill="none" aria-hidden="true">
      <path
        d="M50 3 C52 38, 62 48, 97 50 C62 52, 52 62, 50 97 C48 62, 38 52, 3 50 C38 48, 48 38, 50 3 Z"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
        style={pathStyle}
      />
    </svg>
  );
}

interface ProposalSectionProps {
  index: number;
  title: string;
  badge: string;
  motionSummary: string;
  accentHex: string;
  accentSoft: string;
  children: (props: {
    selectedId: string;
    playNonce: number;
    onSelect: (id: string) => void;
    replay: () => void;
  }) => React.ReactNode;
}

function ProposalCard({
  index,
  title,
  badge,
  motionSummary,
  accentHex,
  accentSoft,
  children,
}: ProposalSectionProps) {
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

  const activeNode = LAB_NODES.find((n) => n.id === selectedId) ?? LAB_NODES[0]!;

  return (
    <section className="rounded-3xl border border-white/12 bg-[#0b0a14]/90 p-5 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase"
              style={{
                backgroundColor: accentSoft,
                color: accentHex,
              }}
            >
              اقتراح #{index} · {badge}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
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
          إعادة تشغيل الكليك ↻
        </button>
      </div>

      {/* Interactive Stage Preview */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="flex min-h-[168px] items-center justify-center rounded-2xl border border-white/10 bg-[#05040a] px-4 py-7">
          {children({
            selectedId,
            playNonce,
            onSelect: triggerAnimation,
            replay: () => triggerAnimation(selectedId),
          })}
        </div>

        <div dir="rtl" className="space-y-2 rounded-2xl border border-white/10 bg-black/35 p-4 text-right">
          <p className="text-[11px] font-semibold tracking-wider text-white/50">
            {activeNode.subtitle}
          </p>
          <p className="text-base font-bold text-white">{activeNode.label}</p>
          <p className="text-xs leading-relaxed text-white/70">{activeNode.description}</p>
        </div>
      </div>
    </section>
  );
}

export function AnimationsLabClient() {
  const [customHex, setCustomHex] = useState<string>(ACCENTS[0].hex);
  const [glitterDensity, setGlitterDensity] = useState<GlitterDensity>("rich");

  const accentHex = customHex;
  const accentSoft = hexToRgba(customHex, 0.28);

  return (
    <div className="min-h-screen bg-[#050409] text-white">
      {/* One-shot keyframe rules ONLY — every animation uses forwards and terminates completely */}
      <style jsx global>{`
        @keyframes labPopOnce {
          0% {
            transform: scale(0.86);
          }
          55% {
            transform: scale(1.08);
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes labShockwaveOnce {
          0% {
            transform: scale(0.75);
            opacity: 0.95;
          }
          100% {
            transform: scale(1.58);
            opacity: 0;
          }
        }
        @keyframes labStarRotateSnap {
          0% {
            transform: rotate(-45deg) scale(0.72);
            opacity: 0.25;
          }
          65% {
            transform: rotate(4deg) scale(1.04);
            opacity: 1;
          }
          100% {
            transform: rotate(0deg) scale(1);
            opacity: 1;
          }
        }
        @keyframes labTracePerimeterOnce {
          0% {
            stroke-dashoffset: 260;
            opacity: 0.2;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
        }
        @keyframes labBracketLockOnce {
          0% {
            transform: scale(1.28);
            opacity: 0.15;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes labPrismSweepOnce {
          0% {
            transform: translateX(-120%) rotate(25deg);
            opacity: 0;
          }
          35% {
            opacity: 0.85;
          }
          100% {
            transform: translateX(150%) rotate(25deg);
            opacity: 0;
          }
        }
        @keyframes labCornerBurstOnce {
          0% {
            transform: scale(0.45);
            opacity: 0.95;
          }
          100% {
            transform: scale(1.16);
            opacity: 1;
          }
        }
        @keyframes labNeedleFlareOnce {
          0% {
            transform: scaleY(0.55);
            opacity: 0.3;
          }
          60% {
            transform: scaleY(1.12);
            opacity: 1;
          }
          100% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
        @keyframes labReticleClampOnce {
          0% {
            transform: scale(1.36);
            opacity: 0.1;
          }
          65% {
            transform: scale(0.95);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>

      {/* Isolated Sandbox Header */}
      <header className="border-b border-white/10 bg-[#090812]/95 px-4 py-5 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div dir="rtl" className="text-right">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-[11px] font-semibold text-white/80">
              معمل تجارب منفصل تماماً عن المتجر · /lab
            </span>
            <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              مختبر الجليتار والتطعيمات الفضية + 5 أنيميشنز بانتهاء ثابت
            </h1>
            <p className="mt-1 text-xs text-white/60">
              اختر أي لون لتجربة تدرجه الداخلي مع الأبيض الفضي والجليتار والتطعيمات الدقيقة، واضغط على أي خانة لمشاهدة حركة واحدة ثم ثبات تام.
            </p>
          </div>

          {/* Custom Color + Presets + Glitter Density Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Live Color Picker for ANY chosen color */}
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white shadow-inner transition hover:border-white/50">
              <input
                type="color"
                value={customHex}
                onChange={(e) => setCustomHex(e.target.value)}
                aria-label="اختيار لون مخصص"
                className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span>لونك:</span>
              <span className="font-mono text-[11px] uppercase text-white/80">{customHex}</span>
            </label>

            {ACCENTS.map((item) => {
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

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {/* PROPOSAL 1: Genshin Radial Starburst (Silver-White Glitter + Filigree + One-Shot Halo) */}
        <ProposalCard
          index={1}
          title="اقتراح 1: النجمة الماسية بالجليتار والتطعيم الفضي (Genshin Starburst Nova)"
          badge="أقرب لستايل الصورة"
          motionSummary="المساحة الداخلية: تدرج فضي-أبيض ممزوج بلونك المختار + جليتار ثابت + تطعيمات نجمية وخرز فضي. عند الضغط تنطلق موجة نجمية وتستقر الهالة المحيطة بلا حركة مستمرة."
          accentHex={accentHex}
          accentSoft={accentSoft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="flex items-center gap-5 sm:gap-9">
              {LAB_NODES.map((node) => {
                const active = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelect(node.id)}
                    aria-label={node.label}
                    className="group relative flex h-28 w-28 items-center justify-center focus:outline-none"
                  >
                    {/* One-shot shockwave ring */}
                    {active ? (
                      <span
                        key={`wave-${playNonce}`}
                        style={{ animation: "labShockwaveOnce 520ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-1"
                      >
                        <StarOutlineRing stroke={accentHex} strokeWidth={2} className="h-full w-full" />
                      </span>
                    ) : null}

                    {/* Static settled radiant halo */}
                    {active ? (
                      <span
                        key={`halo-${playNonce}`}
                        style={{
                          animation: "labStarRotateSnap 460ms cubic-bezier(0.22,1,0.36,1) forwards",
                          filter: `drop-shadow(0 0 14px ${accentHex})`,
                        }}
                        className="pointer-events-none absolute inset-1"
                      >
                        <StarOutlineRing stroke="#ffffff" strokeWidth={1.3} className="h-full w-full opacity-90" />
                      </span>
                    ) : null}

                    {/* Ornate Glitter + Silver-White Filigree Inner Star */}
                    <span
                      key={active ? `body-${playNonce}` : "idle"}
                      style={
                        active
                          ? { animation: "labPopOnce 380ms cubic-bezier(0.22,1,0.36,1) forwards" }
                          : undefined
                      }
                      className={`relative z-10 flex h-20 w-20 items-center justify-center transition-opacity duration-200 ${
                        active ? "text-white opacity-100" : "text-white/75 opacity-85 group-hover:opacity-100"
                      }`}
                    >
                      <OrnateStarEmblem
                        variant="star"
                        active={active}
                        accentHex={accentHex}
                        glitterDensity={glitterDensity}
                        className="absolute inset-0 h-full w-full"
                      />
                      <span className="relative z-10">
                        <SampleNodeGlyph id={node.id} />
                      </span>
                      {node.completed ? <CompletedTick accentHex={accentHex} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 2: Astral Seal Crest with Perimeter Stroke & Silver Filigree */}
        <ProposalCard
          index={2}
          title="اقتراح 2: الختم الملكي المطعّم بالفضة ورسم المحيط (Astral Seal Crest)"
          badge="ختم ملكي + تطعيمات"
          motionSummary="مساحة داخلية ثمانية الأضلاع بتدرج فضي-أبيض وجليتار وتطعيمات هندسية. عند الكليك يُرسم خط مضيء حول المحيط وتُغلق الأقواس الأربعة ثم تسكن."
          accentHex={accentHex}
          accentSoft={accentSoft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="flex items-center gap-5 sm:gap-9">
              {LAB_NODES.map((node) => {
                const active = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelect(node.id)}
                    aria-label={node.label}
                    className="group relative flex h-28 w-28 items-center justify-center focus:outline-none"
                  >
                    {active ? (
                      <span
                        key={`trace-${playNonce}`}
                        className="pointer-events-none absolute inset-1"
                        style={{ filter: `drop-shadow(0 0 12px ${accentHex})` }}
                      >
                        <StarOutlineRing
                          stroke={accentHex}
                          strokeWidth={2.2}
                          strokeDasharray="260"
                          pathStyle={{ animation: "labTracePerimeterOnce 480ms ease-out forwards" }}
                          className="h-full w-full"
                        />
                      </span>
                    ) : null}

                    {active ? (
                      <span
                        key={`lock-${playNonce}`}
                        style={{ animation: "labBracketLockOnce 360ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-2"
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                          <path
                            d="M20 30 L20 20 L30 20 M70 20 L80 20 L80 30 M80 70 L80 80 L70 80 M30 80 L20 80 L20 70"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                        </svg>
                      </span>
                    ) : null}

                    <span
                      key={active ? `crest-${playNonce}` : "idle"}
                      style={
                        active
                          ? { animation: "labPopOnce 380ms cubic-bezier(0.22,1,0.36,1) forwards" }
                          : undefined
                      }
                      className={`relative z-10 flex h-20 w-20 items-center justify-center ${
                        active ? "text-white" : "text-white/70 group-hover:text-white"
                      }`}
                    >
                      <OrnateStarEmblem
                        variant="crest"
                        active={active}
                        accentHex={accentHex}
                        glitterDensity={glitterDensity}
                        className="absolute inset-0 h-full w-full"
                      />
                      <span className="relative z-10">
                        <SampleNodeGlyph id={node.id} />
                      </span>
                      {node.completed ? <CompletedTick accentHex={accentHex} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 3: Faceted Silver-Enamel Diamond + Sheen Sweep */}
        <ProposalCard
          index={3}
          title="اقتراح 3: المعين الكريستالي بالجليتار ومسحة البريق (Crystalline Prism)"
          badge="فخامة مجوهرات + لمعان"
          motionSummary="تصميم معين مصقول بتدرج فضي-أبيض وجليتار وتطعيمات داخلية. عند الضغط يمر وميض ضوئي مائل مرة واحدة وتستقر 4 نقاط نجمية في الزوايا بلا حركة."
          accentHex={accentHex}
          accentSoft={accentSoft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="flex items-center gap-6 sm:gap-10">
              {LAB_NODES.map((node) => {
                const active = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelect(node.id)}
                    aria-label={node.label}
                    className="group relative flex h-24 w-24 items-center justify-center focus:outline-none"
                  >
                    {active ? (
                      <span
                        key={`corners-${playNonce}`}
                        style={{ animation: "labCornerBurstOnce 420ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute -inset-1"
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" fill="#ffffff">
                          <circle cx="14" cy="14" r="2.2" />
                          <circle cx="86" cy="14" r="2.2" />
                          <circle cx="14" cy="86" r="2.2" />
                          <circle cx="86" cy="86" r="2.2" />
                        </svg>
                      </span>
                    ) : null}

                    <span
                      key={active ? `plate-${playNonce}` : "idle"}
                      style={{
                        animation: active ? "labPopOnce 380ms ease-out forwards" : undefined,
                        filter: active ? `drop-shadow(0 0 16px ${accentSoft})` : undefined,
                      }}
                      className="relative flex h-20 w-20 items-center justify-center overflow-hidden"
                    >
                      <OrnateStarEmblem
                        variant="diamond"
                        active={active}
                        accentHex={accentHex}
                        glitterDensity={glitterDensity}
                        className="absolute inset-0 h-full w-full"
                      />
                      {active ? (
                        <span
                          key={`sheen-${playNonce}`}
                          style={{ animation: "labPrismSweepOnce 520ms ease-out forwards" }}
                          className="pointer-events-none absolute inset-y-0 w-7 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                        />
                      ) : null}
                      <span className={`relative z-10 ${active ? "text-white" : "text-white/75 group-hover:text-white"}`}>
                        <SampleNodeGlyph id={node.id} />
                      </span>
                    </span>
                    {node.completed ? <CompletedTick accentHex={accentHex} /> : null}
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 4: RA.ai Constellation Track + Glitter Filled Interior */}
        <ProposalCard
          index={4}
          title="اقتراح 4: ربط مباشر مع ستايل هيدر RA.ai + قلب جليتار مطعّم (Constellation Bridge)"
          badge="متناغم مع الهيدر"
          motionSummary="النجمة على خط الأفق تتحول من مفرغة عند السكون إلى قلب ماسي مملوء بالفضي والجليتار ولونك عند الاختيار مع امتداد إبرة عمودية لمرة واحدة ثم ثبات تام."
          accentHex={accentHex}
          accentSoft={accentSoft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="relative flex w-full max-w-md items-center justify-between px-4">
              <div className="pointer-events-none absolute left-4 right-4 top-1/2 h-[1px] -translate-y-1/2 bg-white/30" />

              {LAB_NODES.map((node) => {
                const active = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelect(node.id)}
                    aria-label={node.label}
                    className="group relative z-10 flex h-28 w-28 items-center justify-center focus:outline-none"
                  >
                    {active ? (
                      <span
                        key={`needle-${playNonce}`}
                        style={{ animation: "labNeedleFlareOnce 440ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-gradient-to-b from-transparent via-white to-transparent"
                      />
                    ) : null}

                    <span
                      key={active ? `star-${playNonce}` : "idle"}
                      style={
                        active
                          ? {
                              animation: "labPopOnce 380ms cubic-bezier(0.22,1,0.36,1) forwards",
                              filter: `drop-shadow(0 0 12px ${accentHex})`,
                            }
                          : undefined
                      }
                      className="relative flex h-22 w-22 items-center justify-center"
                    >
                      <OrnateStarEmblem
                        variant="star"
                        active={active}
                        accentHex={accentHex}
                        glitterDensity={glitterDensity}
                        className="absolute inset-0 h-full w-full"
                      />
                      <span className={`relative z-10 ${active ? "text-white" : "text-white/70 group-hover:text-white"}`}>
                        <SampleNodeGlyph id={node.id} />
                      </span>
                    </span>
                    {node.completed ? <CompletedTick accentHex={accentHex} /> : null}
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 5: Cyber Tactical Reticle with Glitter Core */}
        <ProposalCard
          index={5}
          title="اقتراح 5: التصويب التكتيكي مع قلب ماسي مجلتر (Tactical Glitter Lock)"
          badge="سريع + إطار تصويب"
          motionSummary="عند الكليك تنكمش أقواس التصويب الأربعة بسرعة وتمسك النجمة المجلترة والمطعمة بالفضة مع خط إضاءة سفلي ثابت بلا أي حركة بعد التثبيت."
          accentHex={accentHex}
          accentSoft={accentSoft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="flex items-center gap-6 sm:gap-10">
              {LAB_NODES.map((node) => {
                const active = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelect(node.id)}
                    aria-label={node.label}
                    className="group relative flex h-28 w-28 flex-col items-center justify-center focus:outline-none"
                  >
                    {active ? (
                      <span
                        key={`ring-${playNonce}`}
                        style={{
                          animation: "labShockwaveOnce 420ms ease-out forwards",
                          borderColor: accentHex,
                        }}
                        className="pointer-events-none absolute inset-2 rounded-full border"
                      />
                    ) : null}

                    {active ? (
                      <span
                        key={`clamp-${playNonce}`}
                        style={{ animation: "labReticleClampOnce 340ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-1"
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                          <path
                            d="M16 32 L16 16 L32 16 M68 16 L84 16 L84 32 M84 68 L84 84 L68 84 M32 84 L16 84 L16 68"
                            stroke="#ffffff"
                            strokeWidth="2.2"
                          />
                        </svg>
                      </span>
                    ) : null}

                    <span
                      className={`relative z-10 flex h-20 w-20 items-center justify-center transition-colors ${
                        active ? "text-white" : "text-white/70 group-hover:text-white"
                      }`}
                    >
                      <OrnateStarEmblem
                        variant="star"
                        active={active}
                        accentHex={accentHex}
                        glitterDensity={glitterDensity}
                        className="absolute inset-0 h-full w-full"
                      />
                      <span className="relative z-10">
                        <SampleNodeGlyph id={node.id} />
                      </span>
                    </span>

                    <span
                      className={`mt-1 h-[2px] rounded-full transition-all duration-200 ${
                        active ? "w-10 opacity-100" : "w-0 opacity-0"
                      }`}
                      style={{ backgroundColor: accentHex }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>
      </main>
    </div>
  );
}
