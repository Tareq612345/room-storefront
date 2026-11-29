/**
 * @file src/modules/animations-lab/components/TransitionLabClient.tsx
 * @purpose Full-Screen Page Transition Sandbox (/lab/transition/) featuring:
 *   1) Video Wave Stream (Upward-flowing smoky gray ribbons + razor-thin bright white light threads rising like a wave + white frame crest lock)
 *   2) All 4 prior canvas transitions restored cleanly: Vertical Aurora, Tactical Pixel Grid, Scan Curtain, Diagonal Dissolve
 *   Plus direct switcher links to /lab/ and /lab/transitions/.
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
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { LabCategoryHeader } from "./LabCategoryHeader";

interface LabUniverseNode {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  accentHex: string;
  iconPngUrl: string | null;
}

type TransitionVariant =
  | "video-wave"
  | "video-wave-dense"
  | "video-wave-ultra"
  | "vertical-aurora"
  | "tactical-grid"
  | "scan-curtain"
  | "diagonal-dissolve";

type WaveVariant = "video-wave" | "video-wave-dense" | "video-wave-ultra";

interface WaveDensitySpec {
  grayDesktop: number;
  grayMobile: number;
  whiteDesktop: number;
  whiteMobile: number;
  sparkles: number;
  veilPeak: number;
  grayAlphaMin: number;
  grayAlphaSpan: number;
  ribbonMinW: number;
  ribbonSpanW: number;
}

const WAVE_DENSITY_PRESETS: Record<WaveVariant, WaveDensitySpec> = {
  "video-wave": {
    grayDesktop: 74,
    grayMobile: 44,
    whiteDesktop: 76,
    whiteMobile: 42,
    sparkles: 24,
    veilPeak: 0.62,
    grayAlphaMin: 0.24,
    grayAlphaSpan: 0.36,
    ribbonMinW: 5,
    ribbonSpanW: 19,
  },
  "video-wave-dense": {
    grayDesktop: 170,
    grayMobile: 96,
    whiteDesktop: 185,
    whiteMobile: 105,
    sparkles: 44,
    veilPeak: 0.78,
    grayAlphaMin: 0.28,
    grayAlphaSpan: 0.42,
    ribbonMinW: 4,
    ribbonSpanW: 17,
  },
  "video-wave-ultra": {
    grayDesktop: 290,
    grayMobile: 165,
    whiteDesktop: 320,
    whiteMobile: 180,
    sparkles: 68,
    veilPeak: 0.9,
    grayAlphaMin: 0.32,
    grayAlphaSpan: 0.48,
    ribbonMinW: 3,
    ribbonSpanW: 15,
  },
};

function isWaveVariant(v: TransitionVariant): v is WaveVariant {
  return v === "video-wave" || v === "video-wave-dense" || v === "video-wave-ultra";
}

type TransitionPaletteMode = "exact-video" | "universe-tint";
type TransitionSpeed = "fast" | "exact" | "cinematic";

const DEFAULT_PAGES: Record<StarSlotKey, LabUniverseNode> = {
  s1: {
    id: "anime",
    slug: "anime",
    name: "Anime Universe",
    tagline: "أركيف الأنمي والقطع النادرة — إضاءات، مجسمات، وديكورات حصرية.",
    accentHex: "#7c5cff",
    iconPngUrl: null,
  },
  s2: {
    id: "cars",
    slug: "cars",
    name: "Cars Universe",
    tagline: "غرفة عشاق السيارات — مجسمات سيارات، لوحات مضيئة، وتفاصيل جراج فاخرة.",
    accentHex: "#38bdf8",
    iconPngUrl: null,
  },
  c: {
    id: "home",
    slug: "home",
    name: "ROOM Main Hub",
    tagline: "الصفحة الرئيسية — بوابة الفروع الخمس والمنتجات المميزة.",
    accentHex: "#8b6eff",
    iconPngUrl: null,
  },
  s4: {
    id: "gaming",
    slug: "gaming",
    name: "Gaming Arena",
    tagline: "عالم الجيمنج والسيت أب — إكسسوارات RGB وديكورات احترافية.",
    accentHex: "#ec4899",
    iconPngUrl: null,
  },
  s5: {
    id: "collectors",
    slug: "anime",
    name: "Collectors Wing",
    tagline: "الجناح الخامس — إصدارات محدودة ومقتنيات فنية مميزة.",
    accentHex: "#eab308",
    iconPngUrl: null,
  },
};

const SPEED_MS: Record<TransitionSpeed, number> = {
  fast: 800,
  exact: 1120,
  cinematic: 1500,
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 124,
    parseInt(full.slice(2, 4), 16) || 92,
    parseInt(full.slice(4, 6), 16) || 255,
  ];
}

function createGrayRibbonSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const x = c.getContext("2d");
  if (x) {
    const gr = x.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, `rgba(${r},${g},${b},0)`);
    gr.addColorStop(0.34, `rgba(${r},${g},${b},1)`);
    gr.addColorStop(0.68, `rgba(${r},${g},${b},0.92)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr;
    x.fillRect(0, 0, 4, 128);
  }
  return c;
}

function createWhiteThreadSprite(withGlow: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = withGlow ? 14 : 4;
  c.height = 128;
  const x = c.getContext("2d");
  if (x) {
    if (withGlow) {
      const hg = x.createLinearGradient(0, 0, 14, 0);
      hg.addColorStop(0, "rgba(255,255,255,0)");
      hg.addColorStop(0.38, "rgba(255,255,255,0.45)");
      hg.addColorStop(0.5, "rgba(255,255,255,1)");
      hg.addColorStop(0.62, "rgba(255,255,255,0.45)");
      hg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = hg;
      x.fillRect(0, 0, 14, 128);
    } else {
      x.fillStyle = "#ffffff";
      x.fillRect(1, 0, 2, 128);
    }
    x.globalCompositeOperation = "destination-in";
    const vg = x.createLinearGradient(0, 0, 0, 128);
    vg.addColorStop(0, "rgba(255,255,255,0)");
    vg.addColorStop(0.18, "rgba(255,255,255,1)");
    vg.addColorStop(0.58, "rgba(255,255,255,0.72)");
    vg.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = vg;
    x.fillRect(0, 0, c.width, 128);
  }
  return c;
}

function createSparkleSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 48;
  const x = c.getContext("2d");
  if (x) {
    const cx = 24;
    const cy = 24;
    const rad = 16;
    x.shadowColor = "rgba(255,255,255,0.95)";
    x.shadowBlur = 7;
    x.fillStyle = "#ffffff";
    x.beginPath();
    x.moveTo(cx, cy - rad);
    x.bezierCurveTo(cx, cy - rad * 0.17, cx + rad * 0.17, cy, cx + rad, cy);
    x.bezierCurveTo(cx + rad * 0.17, cy, cx, cy + rad * 0.17, cx, cy + rad);
    x.bezierCurveTo(cx, cy + rad * 0.17, cx - rad * 0.17, cy, cx - rad, cy);
    x.bezierCurveTo(cx - rad * 0.17, cy, cx, cy - rad * 0.17, cx, cy - rad);
    x.closePath();
    x.fill();
  }
  return c;
}

function cellHash(col: number, row: number, seed: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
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
  const uid = useId().replace(/:/g, "");
  const gradId = `tr3-fade-${side}-${uid}`;
  const maskId = `tr3-mask-${side}-${uid}`;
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

function StarGlyph({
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
  const activeClass = isActive
    ? "drop-shadow-[0_0_10px_rgba(255,255,255,0.85)] scale-110 opacity-100"
    : "opacity-90 group-hover:opacity-100 group-hover:scale-110";

  if (iconPngUrl) {
    return <img src={iconPngUrl} alt="" className={`${sizeClass} object-contain ${activeClass}`} />;
  }
  if (slug === "cars") {
    return (
      <svg viewBox="0 0 24 24" className={`${sizeClass} text-white ${activeClass}`} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 14l1.5-4.5A2 2 0 0 1 8.4 8h7.2a2 2 0 0 1 1.9 1.5L19 14" />
        <rect x="3" y="14" width="18" height="4" rx="1.5" />
        <circle cx="7" cy="18" r="1.5" fill="currentColor" />
        <circle cx="17" cy="18" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (slug === "gaming") {
    return (
      <svg viewBox="0 0 24 24" className={`${sizeClass} text-white ${activeClass}`} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 11h4M8 9v4M15.5 11.5h.01M17.5 10.5h.01" strokeLinecap="round" />
        <path d="M4.5 16.5L6 9.5A3 3 0 0 1 8.9 7h6.2A3 3 0 0 1 18 9.5l1.5 7a2 2 0 0 1-3.3 1.7L14 16h-4l-2.2 2.2a2 2 0 0 1-3.3-1.7Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`${sizeClass} text-white ${activeClass}`} fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16M4 12h16M7 7.5c3 1.5 7 1.5 10 0M7 16.5c3-1.5 7-1.5 10 0" />
    </svg>
  );
}

/**
 * Unified 60fps Full-Screen Transition Canvas supporting all 5 transition variations:
 * 1. "video-wave": Exact upward-surging wave of smoky GRAY vertical ribbons & razor-thin glowing WHITE upward lines + white frame flash
 * 2. "vertical-aurora": Full vertical misty aurora pillars + 4-point sparkles + border crest
 * 3. "tactical-grid": Pixel mosaic tiles + horizontal light streaks
 * 4. "scan-curtain": Crisp horizontal luminous scan curtain
 * 5. "diagonal-dissolve": Diagonal tile wipe
 */
function TransitionCanvasOverlay({
  active,
  variant,
  paletteMode,
  durationMs,
  accentHex,
  targetName,
  onMidpointSwap,
  onComplete,
}: {
  active: boolean;
  variant: TransitionVariant;
  paletteMode: TransitionPaletteMode;
  durationMs: number;
  accentHex: string;
  targetName: string;
  onMidpointSwap: () => void;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swapCalledRef = useRef(false);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    swapCalledRef.current = false;
    // Cap DPR at 1.25 on heavy full-viewport overlays so Ultra density runs smoothly at 60fps
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const [ar, ag, ab] = hexToRgb(accentHex);

    // Pre-bake offscreen sprite canvases ONCE per transition (eliminates 600+ per-frame gradient/shadowBlur stalls!)
    const graySprites = [
      createGrayRibbonSprite(118, 124, 148),
      createGrayRibbonSprite(154, 160, 184),
      createGrayRibbonSprite(82, 86, 108),
      createGrayRibbonSprite(ar, ag, ab),
    ];
    const whitePlainSprite = createWhiteThreadSprite(false);
    const whiteGlowSprite = createWhiteThreadSprite(true);
    const sparkleSprite = createSparkleSprite();

    let seed = 8841;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Precompute upward-flowing Gray Ribbons & Thin Glowing White Threads scaled cleanly by chosen wave density
    const wavePreset = isWaveVariant(variant) ? WAVE_DENSITY_PRESETS[variant] : WAVE_DENSITY_PRESETS["video-wave"];
    const numGrayRibbons = W < 640 ? wavePreset.grayMobile : wavePreset.grayDesktop;
    const grayRibbons = Array.from({ length: numGrayRibbons }, (_, i) => {
      const x = (i / numGrayRibbons) * W + (rand() - 0.5) * 26;
      const wavePhase = Math.sin((x / W) * Math.PI * 2.2 + 0.5) * 0.06;
      const shade = rand();
      const spriteIdx =
        paletteMode === "universe-tint" && shade > 0.62
          ? 3
          : shade < 0.35
            ? 0
            : shade < 0.7
              ? 1
              : 2;
      return {
        x,
        w: wavePreset.ribbonMinW + rand() * wavePreset.ribbonSpanW,
        h: H * (0.20 + rand() * 0.36),
        startY: H * (0.80 + rand() * 0.58),
        travelY: H * (1.28 + rand() * 0.68),
        delay: Math.max(0, 0.015 + rand() * 0.25 + wavePhase),
        dur: 0.42 + rand() * 0.28,
        alpha: wavePreset.grayAlphaMin + rand() * wavePreset.grayAlphaSpan,
        spriteIdx,
      };
    });

    const numWhiteThreads = W < 640 ? wavePreset.whiteMobile : wavePreset.whiteDesktop;
    const whiteThreads = Array.from({ length: numWhiteThreads }, (_, i) => {
      const x = W * (0.01 + rand() * 0.98);
      const wavePhase = Math.sin((x / W) * Math.PI * 2.2 + 0.5) * 0.05;
      return {
        x,
        w: 0.8 + rand() * 1.55, // razor thin glowing white threads
        h: 46 + rand() * 155,
        startY: H * (0.84 + rand() * 0.54),
        travelY: H * (1.35 + rand() * 0.76),
        delay: Math.max(0, 0.03 + rand() * 0.29 + wavePhase),
        dur: 0.35 + rand() * 0.28,
        alpha: 0.62 + rand() * 0.38,
        heroGlow: i % 5 === 0, // GPU-friendly outer bloom on select hero streaks
      };
    });

    // Sparkles rising gently inside the wave
    const waveSparkles = Array.from({ length: wavePreset.sparkles }, () => ({
      x: W * (0.04 + rand() * 0.92),
      startY: H * (0.32 + rand() * 0.58),
      rise: 55 + rand() * 98,
      size: 4 + rand() * 7.5,
      delay: 0.12 + rand() * 0.34,
      dur: 0.28 + rand() * 0.22,
    }));

    // Aurora columns & streaks for "vertical-aurora" fallback mode
    const auroraCols = Array.from({ length: W < 640 ? 22 : 36 }, (_, i) => {
      const tone = rand();
      return {
        x: (i / (W < 640 ? 22 : 36)) * W + (rand() - 0.5) * 18,
        w: (W / (W < 640 ? 22 : 36)) * (0.9 + rand() * 1.1),
        rgb:
          paletteMode === "universe-tint" && tone > 0.35
            ? ([ar, ag, ab] as [number, number, number])
            : tone < 0.45
              ? ([52, 62, 128] as [number, number, number])
              : tone < 0.78
                ? ([94, 78, 152] as [number, number, number])
                : ([142, 118, 102] as [number, number, number]),
        yStart: (rand() - 0.5) * H * 0.3,
        vy: (rand() > 0.5 ? 1 : -1) * (25 + rand() * 55),
        alphaPeak: 0.28 + rand() * 0.4,
      };
    });

    const auroraStreaks = Array.from({ length: 32 }, () => ({
      x: W * (0.02 + rand() * 0.96),
      y0: H * (0.15 + rand() * 0.7),
      w: rand() > 0.35 ? 1.4 : 5,
      h: 50 + rand() * 120,
      dir: rand() > 0.4 ? -1 : 1,
      speed: 130 + rand() * 170,
      tStart: 0.26 + rand() * 0.34,
      tDur: 0.32 + rand() * 0.2,
      isWhite: rand() > 0.35,
    }));

    const drawFourPointStar = (cx: number, cy: number, radius: number, alpha: number) => {
      if (alpha <= 0.01 || radius <= 0.2) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "rgba(255,255,255,0.95)";
      ctx.shadowBlur = radius * 1.1;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius);
      ctx.bezierCurveTo(cx, cy - radius * 0.17, cx + radius * 0.17, cy, cx + radius, cy);
      ctx.bezierCurveTo(cx + radius * 0.17, cy, cx, cy + radius * 0.17, cx, cy + radius);
      ctx.bezierCurveTo(cx, cy + radius * 0.17, cx - radius * 0.17, cy, cx - radius, cy);
      ctx.bezierCurveTo(cx - radius * 0.17, cy, cx, cy - radius * 0.17, cx, cy - radius);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawTopCrest = (cx: number, yTop: number, alpha: number) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 16;
      ctx.strokeStyle = "#ffffff";
      ctx.fillStyle = "#14182b";
      ctx.lineWidth = 2;
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(cx, yTop - s);
      ctx.lineTo(cx + s, yTop);
      ctx.lineTo(cx, yTop + s);
      ctx.lineTo(cx - s, yTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(cx, yTop - 5.5);
      ctx.lineTo(cx + 5.5, yTop);
      ctx.lineTo(cx, yTop + 5.5);
      ctx.lineTo(cx - 5.5, yTop);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawWhiteFrameLock = (t: number, startT: number) => {
      if (t < startT) return;
      const bt = (t - startT) / (1 - startT);
      const borderAlpha = bt < 0.24 ? bt / 0.24 : Math.max(0, 1 - (bt - 0.24) / 0.76);
      if (borderAlpha <= 0.01) return;

      const inset = 6;
      ctx.save();
      ctx.globalAlpha = borderAlpha;
      ctx.shadowColor = paletteMode === "universe-tint" ? accentHex : "#ffffff";
      ctx.shadowBlur = 20 * borderAlpha + 5;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * borderAlpha})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(inset + 5, inset + 5, W - (inset + 5) * 2, H - (inset + 5) * 2);
      ctx.restore();

      drawTopCrest(W / 2, inset + 10, borderAlpha);
    };

    const tileSize = W < 640 ? 28 : 42;
    const cols = Math.ceil(W / tileSize);
    const rows = Math.ceil(H / tileSize);
    const gridSeed = rand() * 100;

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      ctx.clearRect(0, 0, W, H);

      if (isWaveVariant(variant)) {
        // Swap page cleanly underneath right as the upward flowing wave crest washes through mid-screen (t ≈ 0.34)
        if (t >= 0.34 && !swapCalledRef.current) {
          swapCalledRef.current = true;
          onMidpointSwap();
        }

        // Smooth smoky wave wash band moving Bottom -> Top (scaled by density tier)
        const waveFrontY = H * (1.15 - t * 1.48);
        const bandTop = waveFrontY - H * 0.24;
        const bandBot = waveFrontY + H * 0.24;

        // Soft misty horizon haze following ONLY the rising wave band
        const waveStrength = t < 0.14 ? t / 0.14 : t < 0.58 ? 1 : Math.max(0, 1 - (t - 0.58) / 0.25);
        if (waveStrength > 0.01) {
          const bandGrad = ctx.createLinearGradient(0, bandTop, 0, bandBot);
          const midColor = paletteMode === "universe-tint" ? `${ar},${ag},${ab}` : "116,122,146";
          const vp = wavePreset.veilPeak;
          bandGrad.addColorStop(0, "rgba(18,20,30,0)");
          bandGrad.addColorStop(0.32, `rgba(22,25,38,${vp * 0.9 * waveStrength})`);
          bandGrad.addColorStop(0.5, `rgba(${midColor},${vp * 0.45 * waveStrength})`);
          bandGrad.addColorStop(0.72, `rgba(18,20,30,${vp * waveStrength})`);
          bandGrad.addColorStop(1, "rgba(18,20,30,0)");
          ctx.fillStyle = bandGrad;
          ctx.fillRect(0, Math.max(0, bandTop), W, Math.max(0, bandBot - bandTop));
        }

        // Upward-Flowing Translucent GRAY Vertical Ribbons via zero-allocation sprite blitting
        ctx.save();
        for (const rib of grayRibbons) {
          const lt = (t - rib.delay) / rib.dur;
          if (lt < 0 || lt > 1) continue;
          const easeOut = 1 - Math.pow(1 - lt, 1.55);
          const curY = rib.startY - rib.travelY * easeOut;
          const envAlpha = Math.sin(lt * Math.PI) * rib.alpha;
          if (envAlpha <= 0.005) continue;

          ctx.globalAlpha = envAlpha;
          ctx.drawImage(graySprites[rib.spriteIdx]!, rib.x, curY, rib.w, rib.h);
        }

        // Razor-Thin Bright Glowing WHITE Upward Lines via zero-blur sprite blitting
        for (const th of whiteThreads) {
          const lt = (t - th.delay) / th.dur;
          if (lt < 0 || lt > 1) continue;
          const curY = th.startY - th.travelY * Math.pow(lt, 0.88);
          const envAlpha = Math.sin(lt * Math.PI) * th.alpha;
          if (envAlpha <= 0.01) continue;

          ctx.globalAlpha = envAlpha;
          if (th.heroGlow) {
            ctx.drawImage(whiteGlowSprite, th.x - th.w * 2.5, curY, th.w * 6, th.h);
          } else {
            ctx.drawImage(whitePlainSprite, th.x, curY, Math.max(1.5, th.w), th.h);
          }
        }

        // Crisp 4-point white sparkles via cached sprite
        for (const sp of waveSparkles) {
          const lt = (t - sp.delay) / sp.dur;
          if (lt < 0 || lt > 1) continue;
          const pulse = Math.sin(lt * Math.PI);
          const drawSz = sp.size * (0.45 + 0.65 * pulse) * 3.0;
          const cy = sp.startY - sp.rise * lt;
          ctx.globalAlpha = pulse;
          ctx.drawImage(sparkleSprite, sp.x - drawSz * 0.5, cy - drawSz * 0.5, drawSz, drawSz);
        }
        ctx.restore();

        // Crisp closing white perimeter flash & top diamond crest (F39..F50)
        drawWhiteFrameLock(t, 0.68);
      } else if (variant === "vertical-aurora") {
        if (t >= 0.34 && !swapCalledRef.current) {
          swapCalledRef.current = true;
          onMidpointSwap();
        }
        let veilAlpha = 0;
        if (t < 0.16) veilAlpha = t / 0.16;
        else if (t < 0.42) veilAlpha = 1;
        else if (t < 0.72) {
          const u = (t - 0.42) / 0.3;
          veilAlpha = 1 - u * u * (3 - 2 * u);
        }
        if (veilAlpha > 0.005) {
          ctx.save();
          ctx.globalAlpha = veilAlpha;
          const bg = ctx.createLinearGradient(0, 0, 0, H);
          bg.addColorStop(0, "#12162b");
          bg.addColorStop(0.5, "#191b34");
          bg.addColorStop(1, "#0d1020");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
        const auroraStr = t >= 0.06 && t <= 0.74 ? (t < 0.24 ? (t - 0.06) / 0.18 : t < 0.46 ? 1 : 1 - (t - 0.46) / 0.28) : 0;
        if (auroraStr > 0.01) {
          for (const col of auroraCols) {
            const yOff = col.yStart + col.vy * t;
            const g = ctx.createLinearGradient(col.x, yOff, col.x, yOff + H);
            const [cr, cg, cb] = col.rgb;
            const a = col.alphaPeak * auroraStr;
            g.addColorStop(0, `rgba(${cr},${cg},${cb},0)`);
            g.addColorStop(0.5, `rgba(${cr},${cg},${cb},${a})`);
            g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
            ctx.fillStyle = g;
            ctx.fillRect(col.x, 0, col.w, H);
          }
        }
        for (const st of auroraStreaks) {
          const lt = (t - st.tStart) / st.tDur;
          if (lt < 0 || lt > 1) continue;
          const fade = Math.sin(lt * Math.PI);
          const cy = st.y0 + st.dir * st.speed * lt;
          ctx.fillStyle = st.isWhite ? `rgba(255,255,255,${0.9 * fade})` : `rgba(110,88,185,${0.65 * fade})`;
          ctx.fillRect(st.x, cy, st.w, st.h);
        }
        drawWhiteFrameLock(t, 0.64);
      } else {
        // Prior Tile Grid / Scan Curtain / Diagonal Dissolve modes restored from 850fec9
        if (t >= 0.48 && !swapCalledRef.current) {
          swapCalledRef.current = true;
          onMidpointSwap();
        }
        const isCover = t < 0.45;
        const isHold = t >= 0.45 && t <= 0.56;
        const localP = isCover ? t / 0.45 : isHold ? 1 : (t - 0.56) / 0.44;
        const [cr, cg, cb] = paletteMode === "universe-tint" ? [ar, ag, ab] : [139, 110, 255];

        if (isHold) {
          ctx.fillStyle = "#040309";
          ctx.fillRect(0, 0, W, H);
          drawFourPointStar(W / 2, H / 2 - 16, 20, 0.9);
          ctx.save();
          ctx.fillStyle = "#ffffff";
          ctx.font = "600 14px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(targetName.toUpperCase(), W / 2, H / 2 + 24);
          ctx.restore();
        } else {
          for (let c = 0; c < cols; c++) {
            for (let row = 0; row < rows; row++) {
              const nx = c / Math.max(1, cols - 1);
              const ny = row / Math.max(1, rows - 1);
              const jitter = (cellHash(c, row, gridSeed) - 0.5) * 0.24;
              const thresh =
                variant === "scan-curtain"
                  ? Math.min(0.98, Math.max(0.02, nx * 0.78 + jitter * 0.65 + 0.1))
                  : variant === "diagonal-dissolve"
                    ? Math.min(0.98, Math.max(0.02, (nx + ny) * 0.5 * 0.78 + jitter * 0.7 + 0.1))
                    : Math.min(0.98, Math.max(0.02, nx * 0.72 + (cellHash(0, row, gridSeed + 3) - 0.5) * 0.18 + jitter * 0.55 + 0.12));

              const dist = isCover ? localP - thresh : thresh - localP;
              if (dist > 0) {
                const edge = dist < 0.11;
                ctx.fillStyle = edge
                  ? `rgba(${cr},${cg},${cb},${0.55 * (1 - dist / 0.11) + 0.18})`
                  : "#040309";
                ctx.fillRect(c * tileSize, row * tileSize, tileSize + 0.5, tileSize + 0.5);
              } else if (dist > -0.14) {
                const str = 1 - Math.abs(dist) / 0.14;
                const hr = cellHash(c, row, gridSeed + 17);
                if (hr > 0.38) {
                  ctx.fillStyle = hr > 0.72 ? `rgba(255,255,255,${0.85 * str})` : `rgba(${cr},${cg},${cb},${0.8 * str})`;
                  ctx.fillRect(c * tileSize, row * tileSize + tileSize * 0.4, tileSize * 1.1, hr > 0.8 ? 3 : 1.5);
                }
              }
            }
          }
          if (variant === "scan-curtain") {
            const bx = localP * W;
            const g = ctx.createLinearGradient(bx - 40, 0, bx + 16, 0);
            g.addColorStop(0, "rgba(255,255,255,0)");
            g.addColorStop(0.7, `rgba(${cr},${cg},${cb},0.55)`);
            g.addColorStop(1, "rgba(255,255,255,0.9)");
            ctx.fillStyle = g;
            ctx.fillRect(bx - 40, 0, 56, H);
          }
        }
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, W, H);
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, variant, paletteMode, durationMs, accentHex, targetName, onMidpointSwap, onComplete]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-screen w-screen"
      aria-hidden="true"
    />
  );
}

export function TransitionLabClient() {
  const [nodesMap, setNodesMap] = useState<Record<StarSlotKey, LabUniverseNode>>(DEFAULT_PAGES);
  const [activeSlot, setActiveSlot] = useState<StarSlotKey>("c");
  const [pendingSlot, setPendingSlot] = useState<StarSlotKey>("c");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [variant, setVariant] = useState<TransitionVariant>("video-wave-dense");
  const [paletteMode, setPaletteMode] = useState<TransitionPaletteMode>("exact-video");
  const [speed, setSpeed] = useState<TransitionSpeed>("exact");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const v = new URLSearchParams(window.location.search).get("variant");
    if (
      v === "video-wave" ||
      v === "video-wave-dense" ||
      v === "video-wave-ultra" ||
      v === "vertical-aurora" ||
      v === "tactical-grid" ||
      v === "scan-curtain" ||
      v === "diagonal-dissolve"
    ) {
      setVariant(v);
    }
  }, []);

  const selectVariantAndSyncUrl = useCallback((v: TransitionVariant) => {
    setVariant(v);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("variant", v);
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  useEffect(() => {
    const applyUniverses = (
      list: Array<{
        id: string;
        slug: string;
        name: string;
        tagline?: string;
        accentColor?: string | null;
        iconPngUrl: string | null;
      }>
    ) => {
      if (list.length === 0) return;
      setNodesMap((prev) => ({
        ...prev,
        s1: list[2]
          ? {
              id: list[2].id,
              slug: list[2].slug,
              name: list[2].name,
              tagline: list[2].tagline || prev.s1.tagline,
              accentHex: list[2].accentColor || prev.s1.accentHex,
              iconPngUrl: list[2].iconPngUrl,
            }
          : prev.s1,
        s2: list[0]
          ? {
              id: list[0].id,
              slug: list[0].slug,
              name: list[0].name,
              tagline: list[0].tagline || prev.s2.tagline,
              accentHex: list[0].accentColor || prev.s2.accentHex,
              iconPngUrl: list[0].iconPngUrl,
            }
          : prev.s2,
        s4: list[1]
          ? {
              id: list[1].id,
              slug: list[1].slug,
              name: list[1].name,
              tagline: list[1].tagline || prev.s4.tagline,
              accentHex: list[1].accentColor || prev.s4.accentHex,
              iconPngUrl: list[1].iconPngUrl,
            }
          : prev.s4,
        s5: list[3]
          ? {
              id: list[3].id,
              slug: list[3].slug,
              name: list[3].name,
              tagline: list[3].tagline || prev.s5.tagline,
              accentHex: list[3].accentColor || prev.s5.accentHex,
              iconPngUrl: list[3].iconPngUrl,
            }
          : list[2]
            ? {
                id: list[2].id,
                slug: list[2].slug,
                name: list[2].name,
                tagline: list[2].tagline || prev.s5.tagline,
                accentHex: list[2].accentColor || prev.s5.accentHex,
                iconPngUrl: list[2].iconPngUrl,
              }
            : prev.s5,
      }));
    };

    const cached = getCachedOrganizerUniverses();
    if (cached && cached.length > 0) applyUniverses(cached);

    let mounted = true;
    (async () => {
      try {
        const resolved = await fetchResolvedUniversesForStorefront();
        if (mounted && resolved.length > 0) applyUniverses(resolved);
      } catch {
        // Keep defaults
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const triggerUniverseSwitch = useCallback(
    (slot: StarSlotKey) => {
      if (isTransitioning) return;
      setPendingSlot(slot);
      setIsTransitioning(true);
    },
    [isTransitioning]
  );

  const handleMidpointSwap = useCallback(() => {
    setActiveSlot(pendingSlot);
  }, [pendingSlot]);

  const handleComplete = useCallback(() => {
    setIsTransitioning(false);
  }, []);

  const currentUniverse = nodesMap[activeSlot];
  const targetUniverse = nodesMap[pendingSlot];
  const activeFillPath = RA_STAR_FILL_SILHOUETTES[activeSlot];

  return (
    <div className="min-h-screen bg-[#040308] text-white">
      {/* Unified 3-Icon Category Header with Clear Sub-Options */}
      <LabCategoryHeader
        currentPage="transition"
        defaultCategory="transitions"
        activeWaveVariant={variant}
        onSelectWaveVariant={selectVariantAndSyncUrl}
      />

      {/* Transition Palette + Speed + Variant Strip */}
      <div className="border-b border-white/10 bg-[#090812]/80 px-4 py-3.5">
        <div className="mx-auto flex max-w-7xl flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white/80">
              إعدادات موجة الانتقال (اضغط على أي نجمة بالأسفل للمعاينة):
            </span>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {(
                [
                  { id: "exact-video", label: "جراي + أبيض لامع (زي الفيديو)" },
                  { id: "universe-tint", label: "مزج مع لون العالم" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaletteMode(opt.id)}
                  className={`rounded-xl border px-3 py-1.5 font-semibold transition ${
                    paletteMode === opt.id
                      ? "border-white/60 bg-white/15 text-white"
                      : "border-white/12 bg-white/5 text-white/65 hover:border-white/30"
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <div className="flex items-center gap-1 rounded-xl border border-white/12 bg-black/40 p-1">
                {(
                  [
                    { id: "fast", label: "0.8s" },
                    { id: "exact", label: "1.12s" },
                    { id: "cinematic", label: "1.5s" },
                  ] as const
                ).map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSpeed(sp.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      speed === sp.id ? "bg-white text-black" : "text-white/65 hover:text-white"
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* All 7 Transition Variants Selector */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(
              [
                { id: "video-wave", label: "1. موجة الفيديو (كثافة أصلية)" },
                { id: "video-wave-dense", label: "2. موجة خطوط كثيفة (High Density)" },
                { id: "video-wave-ultra", label: "3. موجة فائقة الكثافة (Ultra Density)" },
                { id: "vertical-aurora", label: "4. أعمدة الشفق والنجوم + إطار" },
                { id: "tactical-grid", label: "5. شبكة المربعات التكتيكية" },
                { id: "scan-curtain", label: "6. ستارة المسح الأفقية" },
                { id: "diagonal-dissolve", label: "7. الانتشار القطري" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => selectVariantAndSyncUrl(opt.id)}
                className={`rounded-xl border px-3 py-1.5 font-semibold transition ${
                  variant === opt.id
                    ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-200"
                    : "border-white/12 bg-white/5 text-white/65 hover:border-white/30"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* EXACT RA.ai 5-STAR HEADER FOR TESTING UNIVERSE SWITCHING */}
      <div className="relative w-full overflow-hidden pt-8 pb-4">
        <div className="flex h-[112px] min-[480px]:h-[142px] sm:h-[176px] md:h-[214px] lg:h-[246px] xl:h-[268px] w-full items-center justify-center">
          <CyberDashTrack side="left" viewBox={RA_LEFT_TRACK_VIEWBOX} segments={RA_LEFT_TRACK_DASHES} />

          <div className="relative h-full aspect-[530/215] shrink-0 select-none">
            <svg viewBox={RA_CENTER_VIEWBOX} className="block h-full w-full pointer-events-none" fill="none" aria-hidden="true">
              <path
                d={activeFillPath}
                fill={currentUniverse.accentHex}
                fillOpacity="0.18"
                stroke={currentUniverse.accentHex}
                strokeWidth="1.5"
                style={{ filter: `drop-shadow(0 0 10px ${currentUniverse.accentHex})` }}
              />

              <path d={RA_STAR_PATHS.outerLeftStroke} stroke="#ffffff" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              <path d={RA_STAR_PATHS.outerRightStroke} stroke="#ffffff" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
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
                  vectorEffect="non-scaling-stroke"
                />
              ))}

              <path d={RA_GLYPHS.R} fill="#ffffff" fillRule="evenodd" />
              <path d={RA_GLYPHS.M} fill="#ffffff" fillRule="evenodd" />
            </svg>

            <button
              type="button"
              onClick={() => triggerUniverseSwitch("c")}
              aria-label="ROOM Home"
              className="absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            />

            {(["s1", "s2", "s4", "s5"] as const).map((slotKey) => {
              const node = nodesMap[slotKey];
              const meta = RA_STAR_META[slotKey];
              const isActive = activeSlot === slotKey;
              return (
                <button
                  key={slotKey}
                  type="button"
                  onClick={() => triggerUniverseSwitch(slotKey)}
                  title={node.name}
                  aria-label={node.name}
                  style={{ left: meta.leftPct }}
                  className="group absolute top-1/2 z-10 flex h-10 w-10 sm:h-14 sm:w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
                >
                  <StarGlyph slug={node.slug} iconPngUrl={node.iconPngUrl} isActive={isActive} />
                </button>
              );
            })}
          </div>

          <CyberDashTrack side="right" viewBox={RA_RIGHT_TRACK_VIEWBOX} segments={RA_RIGHT_TRACK_DASHES} />
        </div>
      </div>

      {/* Simulated Active Universe Page Underneath */}
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-2">
        <div
          dir="rtl"
          className="relative overflow-hidden rounded-3xl border p-8 sm:p-12 transition-colors"
          style={{
            borderColor: `${currentUniverse.accentHex}45`,
            background: `radial-gradient(circle at top right, ${currentUniverse.accentHex}20, rgba(9,8,18,0.92) 60%)`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold"
                style={{
                  borderColor: `${currentUniverse.accentHex}66`,
                  backgroundColor: `${currentUniverse.accentHex}1f`,
                  color: currentUniverse.accentHex,
                }}
              >
                الصفحة المفتوحة حالياً ({activeSlot.toUpperCase()})
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {currentUniverse.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
                {currentUniverse.tagline}
              </p>
            </div>

            <button
              type="button"
              onClick={() => triggerUniverseSwitch(activeSlot)}
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              إعادة تشغيل موجة الانتقال ↻
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[1, 2, 3].map((card) => (
              <div key={card} className="rounded-2xl border border-white/10 bg-black/45 p-5">
                <div
                  className="h-32 w-full rounded-xl border border-white/10"
                  style={{
                    background: `linear-gradient(135deg, ${currentUniverse.accentHex}33 0%, rgba(255,255,255,0.04) 100%)`,
                  }}
                />
                <p className="mt-4 text-sm font-bold text-white">
                  {currentUniverse.name} — عنصر #{card}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  موجة خطوط جراي وخطوط بيضاء لامعة رفيعة تتدفق للأعلى من أسفل الشاشة لأعلاها مع ومضة الإطار النهائي.
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
            <span className="text-xs text-white/55">أو اضغط للتبديل بين الـ 5 عوالم:</span>
            {(["s1", "s2", "c", "s4", "s5"] as const).map((k) => {
              const u = nodesMap[k];
              const isAct = activeSlot === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => triggerUniverseSwitch(k)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isAct
                      ? "border-white bg-white text-black"
                      : "border-white/15 bg-white/5 text-white/80 hover:border-white/40"
                  }`}
                >
                  {u.name}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      <TransitionCanvasOverlay
        active={isTransitioning}
        variant={variant}
        paletteMode={paletteMode}
        durationMs={SPEED_MS[speed]}
        accentHex={targetUniverse.accentHex}
        targetName={targetUniverse.name}
        onMidpointSwap={handleMidpointSwap}
        onComplete={handleComplete}
      />
    </div>
  );
}
