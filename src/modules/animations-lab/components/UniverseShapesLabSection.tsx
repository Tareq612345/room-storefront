/**
 * @file src/modules/animations-lab/components/UniverseShapesLabSection.tsx
 * @purpose New Lab Category ("شكل اليونيفيرس بالرئيسية"):
 *   5 Unified Cosmic / Big-Star / Galactic Homepage Universe Card alternatives with ZERO rectangular boxes.
 *   All cards share one iconic sculptural silhouette per proposal, differentiated immediately by color,
 *   and feature calm subtle continuous ambient CSS animations.
 */

"use client";

import { useEffect, useId, useState } from "react";
import type { UniverseShapeOption } from "./LabCategoryHeader";

export interface LabShapeUniverseItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  accentHex: string;
  iconPngUrl: string | null;
}

type ConcreteShapeId = Exclude<UniverseShapeOption, "all">;

const SHAPE_PROPOSALS: ReadonlyArray<{
  id: ConcreteShapeId;
  index: number;
  title: string;
  badge: string;
  motionSummary: string;
  shapeSummary: string;
}> = [
  {
    id: "nova-star",
    index: 1,
    title: "اقتراح 1: النجمة السماوية الكبرى (Celestial Nova Star)",
    badge: "نجمة عملاقة بدون صندوق",
    motionSummary: "نبض هالة هادئ + دوران بطيء جداً (30 ثانية) لحلقة الأفق خلف النجمة.",
    shapeSummary: "نجمة كبرى موحّدة لكل اليونيفيرسز بإطار فضي متدرج بلون كل عالم، والقلب كوني داكن يتشكل بمجرد تغيير اللون.",
  },
  {
    id: "galaxy-vortex",
    index: 2,
    title: "اقتراح 2: الدوامة المجرية الحلزونية (Galactic Spiral Vortex)",
    badge: "مجرة تدور بنعومة",
    motionSummary: "دوران مستمر هادئ لأذرع المجرة (26 ثانية) وعكس دوران لحزام الغبار النجمي.",
    shapeSummary: "شكل مجري انسيابي مفتوح بدون أي حدود مربعة؛ تغيير اللون يلوّن سُدم المجرة والنواة فوراً.",
  },
  {
    id: "orbital-portal",
    index: 3,
    title: "اقتراح 3: بوابة المذنّب والمدار المائل (Tilted Orbital Portal)",
    badge: "حلقات كوكبية 3D",
    motionSummary: "تنفّس ضوئي ناعم للبوابة وحركة دائرية هادئة لقمرين صغيرين على المدار المائل.",
    shapeSummary: "نجم مركزي تعبر حوله حلقات كوكبية مائلة بتوقيع فضي ولون العالم المختار فقط.",
  },
  {
    id: "prism-star",
    index: 4,
    title: "اقتراح 4: الجوهرة النجمية الثمانية (Faceted Octagram Star)",
    badge: "تداخل نجمتين متبلورتين",
    motionSummary: "تمايل طفيف مستمر للنجمة الخلفية (±6 درجات ببطء) مع بريق داخلي متناوب.",
    shapeSummary: "نجمتان متداخلتان تعطيان هيبة مجرية واضحة مع واجهة موحّدة تتبدل شخصيتها باللون فقط.",
  },
  {
    id: "astrolabe-crest",
    index: 5,
    title: "اقتراح 5: نجمة البوصلة الفضية (Astrolabe Constellation Crest)",
    badge: "نجمة معلّقة بأهلة فضية",
    motionSummary: "طفو رأسي خفيف مستمر + توهّج متتابع للنجوم الجانبية الأربعة.",
    shapeSummary: "تصميم مجرّي جامع بين النجمة والأهلة الفضية المتصلة بروح شريط الهيدر نفسه.",
  },
];

const SHAPE_COLOR_PALETTES: ReadonlyArray<{
  label: string;
  colors: [string, string, string];
}> = [
  { label: "ألوان المتجر الافتراضية", colors: ["#d92323", "#6366f1", "#c94b99"] },
  { label: "نيون سماوي / بنفسجي / ذهبي", colors: ["#06b6d4", "#a855f7", "#eab308"] },
  { label: "زمردي / ناري / وردي", colors: ["#10b981", "#f97316", "#ec4899"] },
  { label: "فضي جليدي متدرج", colors: ["#94a3b8", "#38bdf8", "#e2e8f0"] },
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
  const r = Number.parseInt(full.slice(0, 2), 16) || 139;
  const g = Number.parseInt(full.slice(2, 4), 16) || 110;
  const b = Number.parseInt(full.slice(4, 6), 16) || 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function blendWhite(hex: string, ratio: number): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = Number.parseInt(full.slice(0, 2), 16) || 139;
  const g = Number.parseInt(full.slice(2, 4), 16) || 110;
  const b = Number.parseInt(full.slice(4, 6), 16) || 255;
  const nr = Math.round(r + (248 - r) * ratio);
  const ng = Math.round(g + (250 - g) * ratio);
  const nb = Math.round(b + (255 - b) * ratio);
  return `rgb(${nr}, ${ng}, ${nb})`;
}

function CosmicUniverseGlyph({
  slug,
  iconPngUrl,
  accentHex,
}: {
  slug: string;
  iconPngUrl: string | null;
  accentHex: string;
}) {
  if (iconPngUrl) {
    return (
      <img
        src={iconPngUrl}
        alt=""
        className="h-12 w-12 object-contain transition-transform duration-500 group-hover:scale-110"
        style={{ filter: `drop-shadow(0 0 12px ${hexToRgba(accentHex, 0.75)})` }}
      />
    );
  }
  if (slug === "cars") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-11 w-11 text-white transition-transform duration-500 group-hover:scale-110"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        style={{ filter: `drop-shadow(0 0 10px ${hexToRgba(accentHex, 0.75)})` }}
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
        className="h-11 w-11 text-white transition-transform duration-500 group-hover:scale-110"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        style={{ filter: `drop-shadow(0 0 10px ${hexToRgba(accentHex, 0.75)})` }}
      >
        <path d="M6 11h4M8 9v4M15.5 11.5h.01M17.5 10.5h.01" strokeLinecap="round" />
        <path d="M4.5 16.5L6 9.5A3 3 0 0 1 8.9 7h6.2A3 3 0 0 1 18 9.5l1.5 7a2 2 0 0 1-3.3 1.7L14 16h-4l-2.2 2.2a2 2 0 0 1-3.3-1.7Z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-11 w-11 text-white transition-transform duration-500 group-hover:scale-110"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      style={{ filter: `drop-shadow(0 0 10px ${hexToRgba(accentHex, 0.75)})` }}
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16M4 12h16M7 7.5c3 1.5 7 1.5 10 0M7 16.5c3-1.5 7-1.5 10 0" />
    </svg>
  );
}

/**
 * Renders any of the 5 boxless unified cosmic silhouettes for one Universe.
 */
function CosmicUniverseEmblemCard({
  shapeId,
  universe,
  motionPaused,
}: {
  shapeId: ConcreteShapeId;
  universe: LabShapeUniverseItem;
  motionPaused: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const c = universe.accentHex;
  const lightEdge = blendWhite(c, 0.52);
  const brightTip = blendWhite(c, 0.78);
  const auraGlow = hexToRgba(c, 0.34);

  return (
    <div
      className={`group relative flex flex-col items-center justify-between py-4 transition-transform duration-500 hover:-translate-y-2 ${
        motionPaused ? "ushape-paused" : ""
      }`}
    >
      {/* Boxless Ambient Nebula Glow Directly on Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[42%] h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-95"
        style={{
          background: `radial-gradient(circle, ${hexToRgba(c, 0.36)} 0%, ${hexToRgba(c, 0.08)} 55%, transparent 75%)`,
          animation: "uShapeBreathe 5.4s ease-in-out infinite",
        }}
      />

      {/* Sculpted Giant Star / Galactic Vector Container */}
      <div
        className="relative flex h-[270px] w-[270px] items-center justify-center sm:h-[290px] sm:w-[290px]"
        style={
          shapeId === "astrolabe-crest"
            ? { animation: "uShapeFloat 5.6s ease-in-out infinite" }
            : undefined
        }
      >
        <svg
          viewBox="0 0 260 260"
          className="h-full w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`rim-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor={brightTip} />
              <stop offset="50%" stopColor={lightEdge} />
              <stop offset="100%" stopColor={c} />
            </linearGradient>
            <radialGradient id={`core-${uid}`} cx="50%" cy="48%" r="54%">
              <stop offset="0%" stopColor={hexToRgba(c, 0.28)} />
              <stop offset="52%" stopColor="#120c22" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#05030a" stopOpacity="0.98" />
            </radialGradient>
            <radialGradient id={`gal-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="28%" stopColor={brightTip} stopOpacity="0.72" />
              <stop offset="62%" stopColor={c} stopOpacity="0.34" />
              <stop offset="100%" stopColor={c} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* PROPOSAL 1: CELESTIAL NOVA STAR */}
          {shapeId === "nova-star" ? (
            <>
              <g style={{ transformOrigin: "130px 130px", animation: "uShapeSpinSlow 32s linear infinite" }}>
                <circle
                  cx="130"
                  cy="130"
                  r="94"
                  stroke={lightEdge}
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeDasharray="6 6 2 6"
                />
                <circle cx="130" cy="36" r="2.2" fill="#ffffff" />
                <circle cx="224" cy="130" r="2.2" fill={brightTip} />
                <circle cx="130" cy="224" r="2.2" fill="#ffffff" />
                <circle cx="36" cy="130" r="2.2" fill={brightTip} />
              </g>

              {/* Giant 4-point outer sculpted star + 4 subtle diagonal spurs */}
              <path
                d="M 130 14 C 136 86, 152 104, 174 108 L 182 88 L 152 124 C 174 126, 200 128, 246 130 C 200 132, 174 134, 152 136 L 182 172 L 174 152 C 152 156, 136 174, 130 246 C 124 174, 108 156, 86 152 L 78 172 L 108 136 C 86 134, 60 132, 14 130 C 60 128, 86 126, 108 124 L 78 88 L 86 108 C 108 104, 124 86, 130 14 Z"
                fill={`url(#core-${uid})`}
                stroke={`url(#rim-${uid})`}
                strokeWidth="2.4"
                style={{ filter: `drop-shadow(0 0 14px ${auraGlow})` }}
              />
              <path
                d="M 130 34 C 135 96, 148 112, 226 130 C 148 148, 135 164, 130 226 C 125 164, 112 148, 34 130 C 112 112, 125 96, 130 34 Z"
                stroke="#ffffff"
                strokeOpacity="0.32"
                strokeWidth="1"
              />
              <circle cx="102" cy="96" r="1.4" fill="#ffffff" style={{ animation: "uShapeTwinkle 3.2s ease-in-out infinite" }} />
              <circle cx="164" cy="158" r="1.6" fill="#ffffff" style={{ animation: "uShapeTwinkle 4.1s ease-in-out 1.1s infinite" }} />
              <circle cx="166" cy="98" r="1.2" fill={brightTip} style={{ animation: "uShapeTwinkle 3.8s ease-in-out 0.5s infinite" }} />
            </>
          ) : null}

          {/* PROPOSAL 2: GALACTIC SPIRAL VORTEX */}
          {shapeId === "galaxy-vortex" ? (
            <>
              <circle cx="130" cy="130" r="102" fill={`url(#gal-${uid})`} />

              {/* Outer rotating galactic spiral arms */}
              <g style={{ transformOrigin: "130px 130px", animation: "uShapeSpinSlow 28s linear infinite" }}>
                <path
                  d="M 130 130 C 142 74, 212 68, 222 126 C 230 174, 184 218, 132 214"
                  stroke={lightEdge}
                  strokeOpacity="0.82"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M 130 130 C 118 186, 48 192, 38 134 C 30 86, 76 42, 128 46"
                  stroke={brightTip}
                  strokeOpacity="0.82"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M 130 130 C 86 106, 92 44, 148 38 C 194 34, 232 76, 226 122"
                  stroke={c}
                  strokeOpacity="0.58"
                  strokeWidth="1.6"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
                <path
                  d="M 130 130 C 174 154, 168 216, 112 222 C 66 226, 28 184, 34 138"
                  stroke={c}
                  strokeOpacity="0.58"
                  strokeWidth="1.6"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
                <circle cx="218" cy="126" r="3" fill="#ffffff" />
                <circle cx="42" cy="134" r="3" fill={brightTip} />
                <circle cx="152" cy="42" r="2" fill="#ffffff" />
                <circle cx="108" cy="218" r="2" fill={brightTip} />
              </g>

              {/* Counter-rotating tilted dust ellipse + dark collector core */}
              <g style={{ transformOrigin: "130px 130px", animation: "uShapeSpinReverse 38s linear infinite" }}>
                <ellipse
                  cx="130"
                  cy="130"
                  rx="88"
                  ry="42"
                  transform="rotate(-24 130 130)"
                  stroke="#ffffff"
                  strokeOpacity="0.35"
                  strokeWidth="1.1"
                  strokeDasharray="3 6"
                />
              </g>

              <circle
                cx="130"
                cy="130"
                r="52"
                fill={`url(#core-${uid})`}
                stroke={`url(#rim-${uid})`}
                strokeWidth="2"
                style={{ filter: `drop-shadow(0 0 14px ${auraGlow})` }}
              />
            </>
          ) : null}

          {/* PROPOSAL 3: TILTED ORBITAL PORTAL */}
          {shapeId === "orbital-portal" ? (
            <>
              {/* Back half of tilted planetary orbital rings */}
              <ellipse
                cx="130"
                cy="130"
                rx="114"
                ry="38"
                transform="rotate(-26 130 130)"
                stroke={`url(#rim-${uid})`}
                strokeOpacity="0.72"
                strokeWidth="2"
              />
              <ellipse
                cx="130"
                cy="130"
                rx="96"
                ry="28"
                transform="rotate(24 130 130)"
                stroke="#ffffff"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />

              {/* Central Abyssal Star Core */}
              <path
                d="M 130 38 C 138 98, 162 122, 222 130 C 162 138, 138 162, 130 222 C 122 162, 98 138, 38 130 C 98 122, 122 98, 130 38 Z"
                fill={`url(#core-${uid})`}
                stroke={`url(#rim-${uid})`}
                strokeWidth="2.2"
                style={{ filter: `drop-shadow(0 0 14px ${auraGlow})` }}
              />
              <circle
                cx="130"
                cy="130"
                r="48"
                fill={`url(#core-${uid})`}
                stroke={brightTip}
                strokeOpacity="0.75"
                strokeWidth="1.5"
              />

              {/* Orbiting tiny moon & star sparkles around perimeter */}
              <g style={{ transformOrigin: "130px 130px", animation: "uShapeSpinSlow 18s linear infinite" }}>
                <circle cx="222" cy="84" r="4.2" fill="#ffffff" style={{ filter: `drop-shadow(0 0 8px ${c})` }} />
                <circle cx="38" cy="176" r="3" fill={brightTip} />
              </g>
            </>
          ) : null}

          {/* PROPOSAL 4: FACETED OCTAGRAM PRISM STAR */}
          {shapeId === "prism-star" ? (
            <>
              {/* Slowly rocking outer rotated square-star lattice */}
              <g style={{ transformOrigin: "130px 130px", animation: "uShapeTiltGentle 12s ease-in-out infinite" }}>
                <path
                  d="M 130 20 L 154 106 L 240 130 L 154 154 L 130 240 L 106 154 L 20 130 L 106 106 Z"
                  fill={hexToRgba(c, 0.14)}
                  stroke={lightEdge}
                  strokeOpacity="0.78"
                  strokeWidth="1.7"
                />
              </g>

              {/* Rotated 45° inner diamond star */}
              <path
                d="M 54 54 L 130 92 L 206 54 L 168 130 L 206 206 L 130 168 L 54 206 L 92 130 Z"
                fill={`url(#core-${uid})`}
                stroke={`url(#rim-${uid})`}
                strokeWidth="2"
                style={{ filter: `drop-shadow(0 0 12px ${auraGlow})` }}
              />

              <polygon
                points="130,68 192,130 130,192 68,130"
                fill={hexToRgba(c, 0.12)}
                stroke="#ffffff"
                strokeOpacity="0.55"
                strokeWidth="1.1"
              />
              <circle cx="130" cy="40" r="2" fill="#ffffff" style={{ animation: "uShapeTwinkle 2.8s ease-in-out infinite" }} />
              <circle cx="220" cy="130" r="2" fill="#ffffff" style={{ animation: "uShapeTwinkle 2.8s ease-in-out 0.7s infinite" }} />
              <circle cx="130" cy="220" r="2" fill="#ffffff" style={{ animation: "uShapeTwinkle 2.8s ease-in-out 1.4s infinite" }} />
              <circle cx="40" cy="130" r="2" fill="#ffffff" style={{ animation: "uShapeTwinkle 2.8s ease-in-out 2.1s infinite" }} />
            </>
          ) : null}

          {/* PROPOSAL 5: ASTROLABE CONSTELLATION CREST */}
          {shapeId === "astrolabe-crest" ? (
            <>
              {/* Upper & lower open silver celestial crescents (matching RA.ai cosmic horizon spirit) */}
              <path
                d="M 46 84 A 96 96 0 0 1 214 84"
                stroke={`url(#rim-${uid})`}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 60 72 A 84 84 0 0 1 200 72"
                stroke="#ffffff"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <path
                d="M 46 176 A 96 96 0 0 0 214 176"
                stroke={`url(#rim-${uid})`}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 60 188 A 84 84 0 0 0 200 188"
                stroke="#ffffff"
                strokeOpacity="0.45"
                strokeWidth="1"
              />

              {/* Subtle horizontal needles */}
              <line x1="12" y1="130" x2="54" y2="130" stroke={lightEdge} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="206" y1="130" x2="248" y2="130" stroke={lightEdge} strokeWidth="1.4" strokeLinecap="round" />

              {/* Core upright star shield */}
              <path
                d="M 130 28 C 136 92, 160 116, 224 130 C 160 144, 136 168, 130 232 C 124 168, 100 144, 36 130 C 100 116, 124 92, 130 28 Z"
                fill={`url(#core-${uid})`}
                stroke={`url(#rim-${uid})`}
                strokeWidth="2.3"
                style={{ filter: `drop-shadow(0 0 14px ${auraGlow})` }}
              />

              <circle cx="52" cy="84" r="2.6" fill="#ffffff" style={{ animation: "uShapeTwinkle 3.2s ease-in-out infinite" }} />
              <circle cx="208" cy="84" r="2.6" fill={brightTip} style={{ animation: "uShapeTwinkle 3.2s ease-in-out 0.8s infinite" }} />
              <circle cx="52" cy="176" r="2.6" fill={brightTip} style={{ animation: "uShapeTwinkle 3.2s ease-in-out 1.6s infinite" }} />
              <circle cx="208" cy="176" r="2.6" fill="#ffffff" style={{ animation: "uShapeTwinkle 3.2s ease-in-out 2.4s infinite" }} />
            </>
          ) : null}
        </svg>

        {/* Centered PNG / Vector Symbol floating cleanly inside Cosmic Core */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <CosmicUniverseGlyph
            slug={universe.slug}
            iconPngUrl={universe.iconPngUrl}
            accentHex={c}
          />
        </div>
      </div>

      {/* Floating Crisp Cosmic Title Badge (NO heavy full card box!) */}
      <div className="relative z-10 -mt-3 flex flex-col items-center text-center">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md"
          style={{
            borderColor: hexToRgba(c, 0.5),
            backgroundColor: "rgba(6,4,12,0.78)",
            color: lightEdge,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
          Enter Universe
        </span>
        <h3 className="mt-2 font-serif text-lg font-bold tracking-wide text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {universe.name}
        </h3>
        <p className="mt-0.5 line-clamp-1 max-w-[230px] text-xs text-white/65">
          {universe.tagline}
        </p>
      </div>
    </div>
  );
}

export function UniverseShapesLabSection({
  universes,
  selectedShape,
  onSelectShape,
}: {
  universes: LabShapeUniverseItem[];
  selectedShape: UniverseShapeOption;
  onSelectShape: (shape: UniverseShapeOption) => void;
}) {
  const [cardColors, setCardColors] = useState<[string, string, string]>([
    universes[0]?.accentHex ?? "#d92323",
    universes[1]?.accentHex ?? "#6366f1",
    universes[2]?.accentHex ?? "#c94b99",
  ]);
  const [motionPaused, setMotionPaused] = useState(false);

  // Sync default card colors on first arrival of live organizer universes
  useEffect(() => {
    if (universes.length >= 3) {
      setCardColors([
        universes[0]!.accentHex || "#d92323",
        universes[1]!.accentHex || "#6366f1",
        universes[2]!.accentHex || "#c94b99",
      ]);
    }
  }, [universes]);

  const threeUniverses: LabShapeUniverseItem[] = [0, 1, 2].map((idx) => {
    const src = universes[idx];
    return {
      id: src?.id ?? `u-${idx}`,
      slug: src?.slug ?? (idx === 0 ? "cars" : idx === 1 ? "gaming" : "anime"),
      name:
        src?.name ??
        (idx === 0 ? "GARAGE & CARS" : idx === 1 ? "GAMING ARENA" : "ANIME REALM"),
      tagline:
        src?.tagline ??
        (idx === 0
          ? "سيارات السباق والديكور الحديدي"
          : idx === 1
            ? "سيت أب الجيمنج وإضاءة النيون"
            : "الأنمي والمقتنيات النادرة"),
      accentHex: cardColors[idx] ?? "#8b6eff",
      iconPngUrl: src?.iconPngUrl ?? null,
    };
  });

  const visibleProposals =
    selectedShape === "all"
      ? SHAPE_PROPOSALS
      : SHAPE_PROPOSALS.filter((p) => p.id === selectedShape);

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 px-4 py-6 pb-16">
      <style jsx global>{`
        @keyframes uShapeSpinSlow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes uShapeSpinReverse {
          from {
            transform: rotate(360deg);
          }
          to {
            transform: rotate(0deg);
          }
        }
        @keyframes uShapeBreathe {
          0%,
          100% {
            transform: translate(-50%, -50%) scale(0.95);
            opacity: 0.72;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.08);
            opacity: 1;
          }
        }
        @keyframes uShapeTwinkle {
          0%,
          100% {
            opacity: 0.35;
            transform: scale(0.85);
          }
          50% {
            opacity: 1;
            transform: scale(1.3);
          }
        }
        @keyframes uShapeTiltGentle {
          0%,
          100% {
            transform: rotate(-5deg) scale(0.98);
          }
          50% {
            transform: rotate(5deg) scale(1.03);
          }
        }
        @keyframes uShapeFloat {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-7px);
          }
        }
        .ushape-paused * {
          animation-play-state: paused !important;
        }
      `}</style>

      {/* Interactive Color + Animation Tester Toolbar */}
      <div className="rounded-3xl border border-white/15 bg-[#0a0815]/95 p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full border border-pink-400/40 bg-pink-500/15 px-3 py-0.5 text-[11px] font-bold text-pink-200">
              جديد · أشكال اليونيفيرس الموحدة بالصفحة الرئيسية
            </span>
            <h2 className="mt-1.5 text-lg font-bold text-white">
              جرّب تغيير لون كل عالم وشوف إزاي نفس الشكل بيتمايز باللون فقط (بدون مربعات)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                motionPaused
                  ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                  : "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              {motionPaused ? "الحركة متوقفة (تشغيل ▶)" : "حركة هادئة مستمرة (إيقاف ⏸)"}
            </button>
          </div>
        </div>

        {/* 3 Independent Color Pickers for the 3 Homepage Universes + Palettes */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
          {threeUniverses.map((u, idx) => (
            <label
              key={u.id}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-white hover:border-white/35"
            >
              <input
                type="color"
                value={cardColors[idx] ?? "#8b6eff"}
                onChange={(e) => {
                  const val = e.target.value;
                  setCardColors((prev) => {
                    const next: [string, string, string] = [...prev] as [string, string, string];
                    next[idx] = val;
                    return next;
                  });
                }}
                aria-label={`لون ${u.name}`}
                className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span>{u.name}:</span>
              <span className="font-mono text-[11px] uppercase text-white/70">
                {cardColors[idx]}
              </span>
            </label>
          ))}

          <div className="flex flex-wrap items-center gap-1.5">
            {SHAPE_COLOR_PALETTES.map((pal) => (
              <button
                key={pal.label}
                type="button"
                onClick={() => setCardColors([...pal.colors])}
                className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white/80 hover:border-white/35 hover:bg-white/10"
              >
                <span className="flex -space-x-1">
                  {pal.colors.map((hex, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 rounded-full border border-black"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
                <span>{pal.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Render Selected Cosmic Universe Shape Proposals */}
      {visibleProposals.map((proposal) => (
        <section
          key={proposal.id}
          className="rounded-3xl border border-white/10 bg-[#05030b] px-4 py-7 sm:px-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-pink-400/40 bg-pink-500/15 px-3 py-0.5 text-[11px] font-bold text-pink-200">
                  اقتراح #{proposal.index} · {proposal.badge}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/70">
                  {proposal.motionSummary}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-white sm:text-lg">
                {proposal.title}
              </h3>
              <p className="mt-0.5 text-xs text-white/60">{proposal.shapeSummary}</p>
            </div>

            {selectedShape === "all" ? (
              <button
                type="button"
                onClick={() => onSelectShape(proposal.id)}
                className="rounded-xl border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85 hover:border-white/40 hover:bg-white/10"
              >
                التركيز على هذا الشكل
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectShape("all")}
                className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                عرض كل الـ 5 أشكال ↩
              </button>
            )}
          </div>

          {/* 3 Unified Universes Floating Directly Over Dark Canvas (No Boxes!) */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
            {threeUniverses.map((u) => (
              <CosmicUniverseEmblemCard
                key={`${proposal.id}-${u.id}`}
                shapeId={proposal.id}
                universe={u}
                motionPaused={motionPaused}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
