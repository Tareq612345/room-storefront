/**
 * @file src/modules/animations-lab/components/UniverseShapesLabSection.tsx
 * @purpose New Lab Category ("شكل اليونيفيرس بالرئيسية"):
 *   5 Unified Abyssal Spatial Rift & Deep Cosmic Void Portal proposals inspired by dimensional space-tear aesthetics:
 *   - No boxy rectangle cards; transparent canvas integration
 *   - Deep dark-violet obsidian cosmic depths inside + distant star clusters + receding inward perspective layers
 *   - Silver & subtle prismatic/universe-colored rim highlights so changing ONLY color dramatically differentiates worlds
 *   - Ultra-light 60fps GPU-composited animations (0 blur-3xl, 0 per-frame drop-shadow filters)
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

const RIFT_PROPOSALS: ReadonlyArray<{
  id: ConcreteShapeId;
  index: number;
  title: string;
  badge: string;
  motionSummary: string;
  shapeSummary: string;
}> = [
  {
    id: "abyss-rift",
    index: 1,
    title: "اقتراح 1: الشق الفضائي الكوني (Dimensional Abyss Rift — روح الصورة)",
    badge: "شق بُعدي + عمق بنفسجي",
    motionSummary: "انجراف ناعم للخطوط الرأسية والوميض النجمي (GPU خفيف 60fps).",
    shapeSummary:
      "تمزّق متقاطع حاد في الفضاء بحواف زجاجية فضية وقزحية ولون العالم، يكشف من الداخل فراغاً كونياً داكناً بنفسجياً بطبقات عمق متداخلة للداخل.",
  },
  {
    id: "cosmic-vortex-rift",
    index: 2,
    title: "اقتراح 2: شق المجرة الحلزونية العميقة (Cosmic Whirlpool Fracture)",
    badge: "شق يكشف مجرة تدور بالداخل",
    motionSummary: "دوران بطيء جداً (28 ثانية) لأذرع المجرة خلف الشق الكوني فقط.",
    shapeSummary:
      "فجوة فضائية ممزقة تطل مباشرة على أذرع مجرة حلزونية بنفسجية داكنة مع تطعيمة لون العالم وحبيبات غبار نجمي ساحب للداخل.",
  },
  {
    id: "singularity-tunnel",
    index: 3,
    title: "اقتراح 3: نفق العمق اللانهائي (Inward Portal Tunnel)",
    badge: "إحساس دخول حقيقي للداخل",
    motionSummary: "تدفق طبقات عمق متتابعة تسحب النظر للداخل باستمرار وهدوء.",
    shapeSummary:
      "بوابة بُعدية تحتوي 5 طبقات عمق متتالية تنكمش بنعومة نحو نقطة سحيقة مضيئة في المركز، تحسسك أن هناك عالماً بالداخل ينتظرك.",
  },
  {
    id: "horizon-slash",
    index: 4,
    title: "اقتراح 4: تمزّق الأفق والخيوط الصاعدة (Prismatic Horizon Tear)",
    badge: "شق أفقي + خيوط ضوء صاعدة",
    motionSummary: "خيوط ضوئية رفيعة تتصاعد بهدوء عبر الشق الكوني (بدون ثقل).",
    shapeSummary:
      "شق أفقي مائل واسع كأنه يفتح ستار الفضاء عن سديم بنفسجي داكن ونجوم دقيقة متصلة بروح موجة الانتقال.",
  },
  {
    id: "void-eclipse",
    index: 5,
    title: "اقتراح 5: كسوف الفراغ المجرّي (Abyssal Eclipse Aperture)",
    badge: "انكسار فراغ داكن",
    motionSummary: "انجراف هادئ لشظايا المدار وبريق خافت على حواف الكسوف.",
    shapeSummary:
      "نواة ظلام كوني ينفتح فيها شرخ متوهج بلون العالم الممزوج بالفضي والبنفسجي الداكن كأنها بوابة في الفضاء العميق.",
  },
];

const RIFT_COLOR_PALETTES: ReadonlyArray<{
  label: string;
  colors: [string, string, string];
}> = [
  { label: "أحمر / نيلي / بنفسجي (المتجر)", colors: ["#e11d48", "#6366f1", "#a855f7"] },
  { label: "أزرق قزحي / بنفسجي / وردي", colors: ["#38bdf8", "#8b5cf6", "#ec4899"] },
  { label: "ذهبي / بنفسجي عميق / سماوي", colors: ["#eab308", "#7c3aed", "#22d3ee"] },
  { label: "زمردي / ناري / كرستال", colors: ["#10b981", "#f43f5e", "#cbd5e1"] },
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
  const g = Number.parseInt(full.slice(2, 4), 16) || 92;
  const b = Number.parseInt(full.slice(4, 6), 16) || 246;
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
  const g = Number.parseInt(full.slice(2, 4), 16) || 92;
  const b = Number.parseInt(full.slice(4, 6), 16) || 246;
  const nr = Math.round(r + (248 - r) * ratio);
  const ng = Math.round(g + (250 - g) * ratio);
  const nb = Math.round(b + (255 - b) * ratio);
  return `rgb(${nr}, ${ng}, ${nb})`;
}

// Sharp 4-point pinpoint star path helper
function fourPointPath(cx: number, cy: number, s: number): string {
  const k = s * 0.16;
  return `M ${cx} ${cy - s} C ${cx + k} ${cy - k}, ${cx + k} ${cy - k}, ${cx + s} ${cy} C ${cx + k} ${cy + k}, ${cx + k} ${cy + k}, ${cx} ${cy + s} C ${cx - k} ${cy + k}, ${cx - k} ${cy + k}, ${cx - s} ${cy} C ${cx - k} ${cy - k}, ${cx - k} ${cy - k}, ${cx} ${cy - s} Z`;
}

// Dimensional cross-rift path (sharp vertical needle + torn central aperture like the uploaded image)
const ABYSS_RIFT_PATH =
  "M 140 8 L 143 84 L 154 114 L 182 128 L 266 135 L 182 142 L 154 156 L 143 186 L 140 262 L 137 186 L 126 156 L 98 142 L 14 135 L 98 128 L 126 114 L 137 84 Z";

// Deeper cosmic fracture mouth opening wider for inner vortex visibility
const VORTEX_RIFT_PATH =
  "M 140 16 C 149 62, 168 88, 198 98 L 182 120 C 194 126, 224 131, 260 135 C 224 139, 194 144, 182 150 L 198 172 C 168 182, 149 208, 140 254 C 131 208, 112 182, 82 172 L 98 150 C 86 144, 56 139, 20 135 C 56 131, 86 126, 98 120 L 82 98 C 112 88, 131 62, 140 16 Z";

// Horizontal lightning spatial fissure for Horizon Slash
const HORIZON_TEAR_PATH =
  "M 14 135 L 74 123 L 104 94 L 140 108 L 178 86 L 204 120 L 266 135 L 204 150 L 176 184 L 140 164 L 102 180 L 74 148 Z";

function AbyssUniverseGlyph({
  slug,
  iconPngUrl,
}: {
  slug: string;
  iconPngUrl: string | null;
}) {
  if (iconPngUrl) {
    return (
      <img
        src={iconPngUrl}
        alt=""
        className="h-9 w-9 object-contain opacity-95 transition-transform duration-500 group-hover:scale-110"
      />
    );
  }
  if (slug === "cars") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-8 w-8 text-white/95 transition-transform duration-500 group-hover:scale-110"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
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
        className="h-8 w-8 text-white/95 transition-transform duration-500 group-hover:scale-110"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M6 11h4M8 9v4M15.5 11.5h.01M17.5 10.5h.01" strokeLinecap="round" />
        <path d="M4.5 16.5L6 9.5A3 3 0 0 1 8.9 7h6.2A3 3 0 0 1 18 9.5l1.5 7a2 2 0 0 1-3.3 1.7L14 16h-4l-2.2 2.2a2 2 0 0 1-3.3-1.7Z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-8 w-8 text-white/95 transition-transform duration-500 group-hover:scale-110"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16M4 12h16M7 7.5c3 1.5 7 1.5 10 0M7 16.5c3-1.5 7-1.5 10 0" />
    </svg>
  );
}

/**
 * Lightweight 60fps Abyssal Spatial Rift & Deep Cosmic Void Portal card.
 * ZERO blur-3xl and ZERO per-frame SVG drop-shadow filters.
 */
function AbyssRiftPortalCard({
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
  const lightEdge = blendWhite(c, 0.56);
  const brightSilver = blendWhite(c, 0.84);

  return (
    <div
      className={`group relative flex flex-col items-center justify-between py-3 transition-transform duration-500 hover:-translate-y-1.5 ${
        motionPaused ? "rift-paused" : ""
      }`}
    >
      <div className="relative h-[275px] w-[280px] sm:h-[290px] sm:w-[295px]">
        <svg
          viewBox="0 0 280 270"
          className="h-full w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            {/* Pre-feathered soft dark-violet & accent ambient nebula halo (0 blur filters!) */}
            <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={c} stopOpacity="0.34" />
              <stop offset="34%" stopColor="#3b1d78" stopOpacity="0.28" />
              <stop offset="68%" stopColor="#120829" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#04020a" stopOpacity="0" />
            </radialGradient>

            {/* Abyssal dark-violet + deep void depth fill inside torn rift */}
            <radialGradient id={`void-${uid}`} cx="50%" cy="50%" r="54%">
              <stop offset="0%" stopColor="#020106" stopOpacity="0.99" />
              <stop offset="44%" stopColor="#0c051e" stopOpacity="0.98" />
              <stop offset="76%" stopColor="#1e0d42" stopOpacity="0.96" />
              <stop offset="100%" stopColor={hexToRgba(c, 0.55)} stopOpacity="0.95" />
            </radialGradient>

            {/* Iridescent chromatic prismatic rim gradient mimicking light refraction on rift edges */}
            <linearGradient id={`prism-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="22%" stopColor="#bae6fd" stopOpacity="0.9" />
              <stop offset="48%" stopColor={lightEdge} stopOpacity="0.95" />
              <stop offset="72%" stopColor="#f5d0fe" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.96" />
            </linearGradient>

            {/* Vertical light thread streak gradient */}
            <linearGradient id={`thread-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={c} stopOpacity="0" />
              <stop offset="45%" stopColor={brightSilver} stopOpacity="0.72" />
              <stop offset="85%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            <clipPath id={`clip-abyss-${uid}`}>
              <path d={ABYSS_RIFT_PATH} />
            </clipPath>
            <clipPath id={`clip-vortex-${uid}`}>
              <path d={VORTEX_RIFT_PATH} />
            </clipPath>
            <clipPath id={`clip-horizon-${uid}`}>
              <path d={HORIZON_TEAR_PATH} />
            </clipPath>
            <clipPath id={`clip-circle-${uid}`}>
              <circle cx="140" cy="135" r="78" />
            </clipPath>
          </defs>

          {/* Subtle pre-feathered cosmic nebula backdrop glow behind every portal */}
          <circle cx="140" cy="135" r="126" fill={`url(#halo-${uid})`} />

          {/* ================= PROPOSAL 1: ABYSSAL DIMENSIONAL RIFT (Image-Inspired) ================= */}
          {shapeId === "abyss-rift" ? (
            <>
              {/* Faint space-lensing shockwave sphere framing the tear */}
              <circle
                cx="140"
                cy="135"
                r="82"
                stroke={`url(#prism-${uid})`}
                strokeOpacity="0.34"
                strokeWidth="1.2"
              />
              <circle
                cx="140"
                cy="135"
                r="62"
                stroke="#ffffff"
                strokeOpacity="0.14"
                strokeWidth="0.9"
                strokeDasharray="3 5"
              />

              {/* Diagonal faint spatial shards */}
              <line x1="34" y1="68" x2="246" y2="202" stroke={`url(#prism-${uid})`} strokeOpacity="0.48" strokeWidth="1.4" />
              <line x1="250" y1="74" x2="46" y2="196" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1" />
              <polygon points="154,148 188,236 177,240 148,154" fill={`url(#prism-${uid})`} fillOpacity="0.58" />

              {/* Soft outer translucent rim stroke (zero heavy drop-shadow filter!) */}
              <path d={ABYSS_RIFT_PATH} stroke={hexToRgba(c, 0.3)} strokeWidth="8" strokeLinejoin="round" />

              {/* Open Abyssal Dark-Violet Cosmic Space Interior */}
              <g clipPath={`url(#clip-abyss-${uid})`}>
                <path d={ABYSS_RIFT_PATH} fill={`url(#void-${uid})`} />

                {/* Inward receding abyssal perspective echoes ("عمق لجوا") */}
                <g
                  style={{
                    transformOrigin: "140px 135px",
                    willChange: "transform",
                    animation: "riftPulseDepth 6.5s ease-in-out infinite",
                  }}
                >
                  <path
                    d={ABYSS_RIFT_PATH}
                    fill="#030109"
                    fillOpacity="0.88"
                    stroke={lightEdge}
                    strokeOpacity="0.36"
                    strokeWidth="1.1"
                    transform="translate(140 135) scale(0.76) translate(-140 -135)"
                  />
                  <path
                    d={ABYSS_RIFT_PATH}
                    fill="#010004"
                    fillOpacity="0.96"
                    stroke={brightSilver}
                    strokeOpacity="0.3"
                    strokeWidth="0.9"
                    transform="translate(140 135) scale(0.50) translate(-140 -135)"
                  />
                </g>

                {/* Crisp dark-space pinpoint stars & dust peering through the tear */}
                <path d={fourPointPath(140, 92, 4.2)} fill="#ffffff" fillOpacity="0.92" />
                <path d={fourPointPath(112, 135, 3.6)} fill={brightSilver} fillOpacity="0.88" />
                <path d={fourPointPath(168, 135, 3.6)} fill="#ffffff" fillOpacity="0.9" />
                <path d={fourPointPath(140, 178, 3.8)} fill={lightEdge} fillOpacity="0.88" />
                <circle cx="126" cy="116" r="1.1" fill="#ffffff" fillOpacity="0.85" />
                <circle cx="155" cy="118" r="0.9" fill="#bae6fd" fillOpacity="0.8" />
                <circle cx="123" cy="152" r="1.0" fill="#f5d0fe" fillOpacity="0.82" />
                <circle cx="157" cy="154" r="1.1" fill="#ffffff" fillOpacity="0.85" />
              </g>

              {/* Razor-crisp iridescent outer edge border */}
              <path d={ABYSS_RIFT_PATH} stroke={`url(#prism-${uid})`} strokeWidth="2.1" strokeLinejoin="round" />

              {/* Four shimmering flare sparks near tear vertices + gliding vertical data bars */}
              <g style={{ willChange: "transform, opacity", animation: "riftTwinkle 3.4s ease-in-out infinite" }}>
                <path d={fourPointPath(120, 114, 9.5)} fill="#ffffff" fillOpacity="0.9" />
                <path d={fourPointPath(160, 156, 8)} fill={brightSilver} fillOpacity="0.88" />
              </g>
              <g style={{ willChange: "transform, opacity", animation: "riftTwinkle 4.2s ease-in-out 1.4s infinite" }}>
                <path d={fourPointPath(162, 112, 7.5)} fill="#ffffff" fillOpacity="0.86" />
                <path d={fourPointPath(118, 158, 7.5)} fill={lightEdge} fillOpacity="0.85" />
              </g>

              {/* Vertical light streaks echoing the dimensional fracture image */}
              <g style={{ willChange: "transform", animation: "riftFloatY 5.2s ease-in-out infinite" }}>
                <rect x="208" y="42" width="4" height="44" rx="1" fill={`url(#thread-${uid})`} />
                <rect x="64" y="64" width="2.5" height="34" rx="1" fill={`url(#thread-${uid})`} />
                <rect x="224" y="168" width="3" height="36" rx="1" fill={`url(#thread-${uid})`} />
                <rect x="52" y="176" width="2" height="28" rx="1" fill={`url(#thread-${uid})`} />
              </g>
            </>
          ) : null}

          {/* ================= PROPOSAL 2: COSMIC WHIRLPOOL RIFT ================= */}
          {shapeId === "cosmic-vortex-rift" ? (
            <>
              <circle cx="140" cy="135" r="88" stroke={lightEdge} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 6" />
              <path d={VORTEX_RIFT_PATH} stroke={hexToRgba(c, 0.3)} strokeWidth="9" strokeLinejoin="round" />

              <g clipPath={`url(#clip-vortex-${uid})`}>
                <path d={VORTEX_RIFT_PATH} fill={`url(#void-${uid})`} />

                {/* Deep rotating violet galaxy arms revealed ONLY inside the torn rift */}
                <g
                  style={{
                    transformOrigin: "140px 135px",
                    willChange: "transform",
                    animation: "riftSpinSlow 28s linear infinite",
                  }}
                >
                  <path
                    d="M 140 135 C 154 88, 210 88, 218 134 C 224 176, 182 214, 138 206"
                    stroke={lightEdge}
                    strokeOpacity="0.72"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 140 135 C 126 182, 70 182, 62 136 C 56 94, 98 56, 142 64"
                    stroke={brightSilver}
                    strokeOpacity="0.72"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 140 135 C 102 114, 110 66, 154 64 C 192 62, 218 98, 212 134"
                    stroke={c}
                    strokeOpacity="0.58"
                    strokeWidth="1.5"
                    strokeDasharray="4 5"
                  />
                  <path
                    d="M 140 135 C 178 156, 170 204, 126 206 C 88 208, 62 172, 68 136"
                    stroke={c}
                    strokeOpacity="0.58"
                    strokeWidth="1.5"
                    strokeDasharray="4 5"
                  />
                  <circle cx="192" cy="108" r="1.5" fill="#ffffff" />
                  <circle cx="92" cy="162" r="1.5" fill={brightSilver} />
                  <circle cx="164" cy="182" r="1.2" fill="#ffffff" />
                  <circle cx="116" cy="88" r="1.2" fill="#bae6fd" />
                </g>

                <circle cx="140" cy="135" r="24" fill="#030109" fillOpacity="0.92" />
              </g>

              <path d={VORTEX_RIFT_PATH} stroke={`url(#prism-${uid})`} strokeWidth="2.1" strokeLinejoin="round" />
              <path d={fourPointPath(198, 98, 6)} fill="#ffffff" fillOpacity="0.88" />
              <path d={fourPointPath(82, 172, 6)} fill={brightSilver} fillOpacity="0.88" />
            </>
          ) : null}

          {/* ================= PROPOSAL 3: INFINITE SINGULARITY TUNNEL ================= */}
          {shapeId === "singularity-tunnel" ? (
            <>
              <ellipse
                cx="140"
                cy="135"
                rx="98"
                ry="44"
                transform="rotate(-18 140 135)"
                stroke={lightEdge}
                strokeOpacity="0.28"
                strokeWidth="1.2"
              />
              <ellipse
                cx="140"
                cy="135"
                rx="88"
                ry="34"
                transform="rotate(20 140 135)"
                stroke="#ffffff"
                strokeOpacity="0.18"
                strokeWidth="1"
                strokeDasharray="3 5"
              />

              {/* Outer Deep Void Chamber */}
              <path d={VORTEX_RIFT_PATH} stroke={hexToRgba(c, 0.28)} strokeWidth="8" />
              <path d={VORTEX_RIFT_PATH} fill={`url(#void-${uid})`} stroke={`url(#prism-${uid})`} strokeWidth="2" />

              {/* Cascading Inward Depth Rings (creating optical "enter inside" illusion) */}
              <g clipPath={`url(#clip-vortex-${uid})`}>
                {[
                  { scale: 0.82, delay: "0s", op: 0.72, color: lightEdge },
                  { scale: 0.64, delay: "-1.5s", op: 0.78, color: brightSilver },
                  { scale: 0.46, delay: "-3s", op: 0.84, color: c },
                  { scale: 0.28, delay: "-4.5s", op: 0.9, color: "#ffffff" },
                ].map((layer, i) => (
                  <g
                    key={i}
                    style={{
                      transformOrigin: "140px 135px",
                      willChange: "transform, opacity",
                      animation: `riftTunnelPull 6s linear ${layer.delay} infinite`,
                    }}
                  >
                    <path
                      d={VORTEX_RIFT_PATH}
                      fill="#04010c"
                      fillOpacity="0.38"
                      stroke={layer.color}
                      strokeOpacity={layer.op}
                      strokeWidth="1.35"
                      transform={`translate(140 135) scale(${layer.scale}) translate(-140 -135)`}
                    />
                  </g>
                ))}

                {/* Deepest abyss core + distant star specks */}
                <circle cx="140" cy="135" r="18" fill="#010005" />
                <path d={fourPointPath(140, 74, 3.2)} fill="#ffffff" fillOpacity="0.9" />
                <path d={fourPointPath(140, 196, 3.2)} fill={brightSilver} fillOpacity="0.9" />
                <circle cx="106" cy="112" r="1.2" fill="#ffffff" fillOpacity="0.75" />
                <circle cx="174" cy="158" r="1.2" fill="#f5d0fe" fillOpacity="0.75" />
              </g>
            </>
          ) : null}

          {/* ================= PROPOSAL 4: PRISMATIC HORIZON SLASH ================= */}
          {shapeId === "horizon-slash" ? (
            <>
              <path d={HORIZON_TEAR_PATH} stroke={hexToRgba(c, 0.34)} strokeWidth="10" strokeLinejoin="round" />

              {/* Vertical ascending luminous streams above & below the cosmic slash */}
              <g style={{ willChange: "transform", animation: "riftFloatY 4.4s ease-in-out infinite" }}>
                <rect x="86" y="42" width="2" height="58" fill={`url(#thread-${uid})`} />
                <rect x="116" y="26" width="1.6" height="72" fill={`url(#thread-${uid})`} />
                <rect x="164" y="32" width="2.2" height="66" fill={`url(#thread-${uid})`} />
                <rect x="194" y="54" width="1.5" height="54" fill={`url(#thread-${uid})`} />
                <rect x="104" y="168" width="1.8" height="62" fill={`url(#thread-${uid})`} />
                <rect x="140" y="176" width="2.2" height="68" fill={`url(#thread-${uid})`} />
                <rect x="176" y="164" width="1.8" height="58" fill={`url(#thread-${uid})`} />
              </g>

              <g clipPath={`url(#clip-horizon-${uid})`}>
                <path d={HORIZON_TEAR_PATH} fill={`url(#void-${uid})`} />
                <path
                  d={HORIZON_TEAR_PATH}
                  fill="#04010b"
                  fillOpacity="0.88"
                  stroke={lightEdge}
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  transform="translate(140 135) scale(0.70) translate(-140 -135)"
                />
                <path d={fourPointPath(94, 135, 3.6)} fill="#ffffff" fillOpacity="0.92" />
                <path d={fourPointPath(188, 135, 3.6)} fill={brightSilver} fillOpacity="0.92" />
                <circle cx="118" cy="116" r="1.2" fill="#ffffff" fillOpacity="0.85" />
                <circle cx="162" cy="154" r="1.2" fill="#bae6fd" fillOpacity="0.85" />
              </g>

              <path d={HORIZON_TEAR_PATH} stroke={`url(#prism-${uid})`} strokeWidth="2.2" strokeLinejoin="round" />
              <line x1="6" y1="135" x2="274" y2="135" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="0.9" />
            </>
          ) : null}

          {/* ================= PROPOSAL 5: ABYSSAL ECLIPSE APERTURE ================= */}
          {shapeId === "void-eclipse" ? (
            <>
              {/* Outer fractured halo rings */}
              <g
                style={{
                  transformOrigin: "140px 135px",
                  willChange: "transform",
                  animation: "riftSpinSlow 36s linear infinite",
                }}
              >
                <circle cx="140" cy="135" r="94" stroke={lightEdge} strokeOpacity="0.38" strokeWidth="1.2" strokeDasharray="12 8 3 8" />
                <path d={fourPointPath(140, 41, 4.5)} fill="#ffffff" />
                <path d={fourPointPath(140, 229, 4.5)} fill={brightSilver} />
              </g>

              {/* Soft colored eclipse corona */}
              <circle cx="140" cy="135" r="80" stroke={hexToRgba(c, 0.36)} strokeWidth="8" />

              {/* Dark Starlit Sphere cracked open down the center */}
              <g clipPath={`url(#clip-circle-${uid})`}>
                <circle cx="140" cy="135" r="78" fill={`url(#void-${uid})`} />

                {/* Deep diagonal spatial fissure splitting the eclipse */}
                <path
                  d="M 108 54 L 136 106 L 168 86 L 148 136 L 182 184 L 140 162 L 106 218 L 126 140 L 82 118 Z"
                  fill="#020007"
                  stroke={`url(#prism-${uid})`}
                  strokeWidth="1.8"
                />

                <path d={fourPointPath(106, 98, 3.8)} fill="#ffffff" fillOpacity="0.9" />
                <path d={fourPointPath(176, 168, 3.8)} fill={brightSilver} fillOpacity="0.9" />
                <circle cx="164" cy="96" r="1.2" fill="#f5d0fe" fillOpacity="0.82" />
                <circle cx="96" cy="166" r="1.3" fill="#ffffff" fillOpacity="0.82" />
              </g>

              <circle cx="140" cy="135" r="78" stroke={`url(#prism-${uid})`} strokeWidth="2.1" />
            </>
          ) : null}
        </svg>

        {/* Subtle Glowing Emblem Suspended Inside the Open Dimensional Void */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-full"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(c, 0.28)} 0%, rgba(4,2,10,0.72) 70%, transparent 100%)`,
            }}
          >
            <AbyssUniverseGlyph slug={universe.slug} iconPngUrl={universe.iconPngUrl} />
          </div>
        </div>
      </div>

      {/* Boxless Minimal Cosmic Label Beneath the Portal */}
      <div className="relative z-10 -mt-2 flex flex-col items-center text-center">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{
            borderColor: hexToRgba(c, 0.55),
            backgroundColor: "rgba(5,3,12,0.84)",
            color: lightEdge,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
          Enter Portal
        </span>
        <h3 className="mt-2 font-serif text-lg font-bold tracking-wide text-white">
          {universe.name}
        </h3>
        <p className="mt-0.5 line-clamp-1 max-w-[235px] text-xs text-white/65">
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
    universes[0]?.accentHex ?? "#e11d48",
    universes[1]?.accentHex ?? "#6366f1",
    universes[2]?.accentHex ?? "#a855f7",
  ]);
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    if (universes.length >= 3) {
      setCardColors([
        universes[0]!.accentHex || "#e11d48",
        universes[1]!.accentHex || "#6366f1",
        universes[2]!.accentHex || "#a855f7",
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
      accentHex: cardColors[idx] ?? "#8b5cf6",
      iconPngUrl: src?.iconPngUrl ?? null,
    };
  });

  const visibleProposals =
    selectedShape === "all"
      ? RIFT_PROPOSALS
      : RIFT_PROPOSALS.filter((p) => p.id === selectedShape);

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 px-4 py-6 pb-16">
      {/* Zero-blur, zero-filter pure GPU transform & opacity keyframes */}
      <style jsx global>{`
        @keyframes riftSpinSlow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes riftPulseDepth {
          0%,
          100% {
            transform: scale(0.95);
          }
          50% {
            transform: scale(1.04);
          }
        }
        @keyframes riftTunnelPull {
          0% {
            transform: scale(1.06);
            opacity: 0;
          }
          22% {
            opacity: 0.9;
          }
          82% {
            opacity: 0.72;
          }
          100% {
            transform: scale(0.54);
            opacity: 0;
          }
        }
        @keyframes riftTwinkle {
          0%,
          100% {
            opacity: 0.55;
            transform: scale(0.92);
          }
          50% {
            opacity: 1;
            transform: scale(1.1);
          }
        }
        @keyframes riftFloatY {
          0%,
          100% {
            transform: translateY(3px);
            opacity: 0.78;
          }
          50% {
            transform: translateY(-7px);
            opacity: 1;
          }
        }
        .rift-paused * {
          animation-play-state: paused !important;
        }
      `}</style>

      {/* Color & Motion Tester Bar */}
      <div className="rounded-3xl border border-white/15 bg-[#0a0815]/95 p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full border border-violet-400/45 bg-violet-500/15 px-3 py-0.5 text-[11px] font-bold text-violet-200">
              بوابات الشق الفضائي الكوني · بدون مربعات وبأداء خفيف جداً (60fps)
            </span>
            <h2 className="mt-1.5 text-lg font-bold text-white">
              نفس البوابة العميقة ذات العمق البنفسجي الداكن لكل عالم — بمجرد ما تغير اللون تتغير شخصيتها
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setMotionPaused((p) => !p)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              motionPaused
                ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                : "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {motionPaused ? "الحركة متوقفة (تشغيل ▶)" : "حركة عمق هادئة (إيقاف ⏸)"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
          {threeUniverses.map((u, idx) => (
            <label
              key={u.id}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-white hover:border-white/35"
            >
              <input
                type="color"
                value={cardColors[idx] ?? "#8b5cf6"}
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
            {RIFT_COLOR_PALETTES.map((pal) => (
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

      {/* Render Selected Abyssal Rift Proposals */}
      {visibleProposals.map((proposal) => (
        <section
          key={proposal.id}
          className="rounded-3xl border border-white/10 bg-[#040309] px-4 py-7 sm:px-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-0.5 text-[11px] font-bold text-violet-200">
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
                عرض كل الـ 5 اقتراحات ↩
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
            {threeUniverses.map((u) => (
              <AbyssRiftPortalCard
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
