/**
 * @file src/modules/animations-lab/components/TransitionLabClient.tsx
 * @purpose Full-Screen Page Transition Lab (/lab/transition/) faithfully reproducing every frame layer of the uploaded video (F14-F50):
 *   1) Deep midnight-indigo veil + soft feathered vertical aurora columns (indigo/violet/warm-amber-or-accent)
 *   2) Crisp white 4-point concave sparkles popping cleanly inside the vertical mist while page swaps at midpoint
 *   3) Tall thin vertical white light-needles & translucent violet glass bars streaking vertically as the new page unveils
 *   4) Brilliant glowing pure-white perimeter frame + top-center diamond crest flash settling completely still (0% idle motion)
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
import { useCallback, useEffect, useId, useRef, useState } from "react";

interface LabUniverseNode {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  accentHex: string;
  iconPngUrl: string | null;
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
  fast: 850,
  exact: 1200, // Exact 36-frame @ 30fps video timing (F14..F50)
  cinematic: 1550,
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

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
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
  const gradId = `tr2-fade-${side}-${uid}`;
  const maskId = `tr2-mask-${side}-${uid}`;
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
 * Exact 1:1 recreation of the Genshin Tactical Sweep card reveal (Frames F14..F50) scaled to 100vw x 100vh:
 * - Soft feathered VERTICAL aurora columns (midnight indigo, violet, subtle warm gold/accent) drifting vertically
 * - Crisp pure-white 4-point diamond stars popping inside the misty veil (F20..F43)
 * - Tall vertical translucent purple bars & 1.5px bright white vertical light needles shooting up/down as veil clears (F24..F41)
 * - Radiant pure-white outer screen frame flash + top-center diamond emblem lock (F39..F50)
 */
function ExactVideoTransitionOverlay({
  active,
  paletteMode,
  durationMs,
  accentHex,
  onMidpointSwap,
  onComplete,
}: {
  active: boolean;
  paletteMode: TransitionPaletteMode;
  durationMs: number;
  accentHex: string;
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const [ar, ag, ab] = hexToRgb(accentHex);

    // Deterministic seeded PRNG for repeatable cinematic layout
    let seed = 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // 1. Vertical Aurora Curtain Columns (visible in F18..F28)
    const numCols = W < 640 ? 22 : 38;
    const auroraCols = Array.from({ length: numCols }, (_, i) => {
      const baseX = (i / numCols) * W + (rand() - 0.5) * 18;
      const colW = (W / numCols) * (0.9 + rand() * 1.15);
      const toneRoll = rand();
      // Exact palette from video F20-F22: deep indigo, muted violet, warm soft gold, or Universe tint
      let rgb: [number, number, number];
      if (paletteMode === "universe-tint" && toneRoll > 0.35) {
        rgb = [ar, ag, ab];
      } else if (toneRoll < 0.45) {
        rgb = [52, 62, 128]; // deep indigo
      } else if (toneRoll < 0.78) {
        rgb = [94, 78, 152]; // muted twilight violet
      } else {
        rgb = [142, 118, 102]; // subtle warm muted gold glow seen in F20/F22 bottom-left!
      }
      return {
        x: baseX,
        w: colW,
        rgb,
        yStart: (rand() - 0.5) * H * 0.35,
        vy: (rand() > 0.5 ? 1 : -1) * (25 + rand() * 55),
        alphaPeak: 0.28 + rand() * 0.42,
      };
    });

    // 2. Concave 4-point Pure-White Sparkles (visible in F20..F43)
    const sparkles = Array.from({ length: 28 }, (_, i) => {
      const isLateHero = i >= 25; // 2-3 crisp late sparkles visible at F41!
      return {
        x: W * (0.06 + rand() * 0.88),
        y: H * (0.08 + rand() * 0.84),
        size: isLateHero ? 9 + rand() * 6 : 5 + rand() * 11,
        tStart: isLateHero ? 0.56 + rand() * 0.14 : 0.14 + rand() * 0.28,
        tDur: isLateHero ? 0.24 : 0.28 + rand() * 0.2,
        vy: (rand() - 0.5) * 28,
      };
    });

    // 3. Thin Vertical Rising/Falling Light Needles & Purple Glass Bars (visible in F24..F45)
    const verticalStreaks = Array.from({ length: 34 }, () => {
      const isWhiteNeedle = rand() > 0.34;
      const dir = rand() > 0.42 ? -1 : 1; // mostly rising + a few dropping
      return {
        x: W * (0.02 + rand() * 0.96),
        y0: H * (0.15 + rand() * 0.7),
        w: isWhiteNeedle ? 1.2 + rand() * 1.4 : 4 + rand() * 6,
        h: isWhiteNeedle ? 42 + rand() * 110 : 70 + rand() * 140,
        dir,
        speed: isWhiteNeedle ? 140 + rand() * 190 : 80 + rand() * 110,
        tStart: 0.26 + rand() * 0.34,
        tDur: 0.28 + rand() * 0.22,
        isWhiteNeedle,
        rgb: paletteMode === "universe-tint" ? ([ar, ag, ab] as [number, number, number]) : ([98, 74, 178] as [number, number, number]),
      };
    });

    const drawFourPointStar = (cx: number, cy: number, radius: number, alpha: number) => {
      if (alpha <= 0.01 || radius <= 0.2) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Subtle soft star glow
      ctx.shadowColor = "rgba(255,255,255,0.9)";
      ctx.shadowBlur = radius * 0.9;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius);
      ctx.bezierCurveTo(cx, cy - radius * 0.18, cx + radius * 0.18, cy, cx + radius, cy);
      ctx.bezierCurveTo(cx + radius * 0.18, cy, cx, cy + radius * 0.18, cx, cy + radius);
      ctx.bezierCurveTo(cx, cy + radius * 0.18, cx - radius * 0.18, cy, cx - radius, cy);
      ctx.bezierCurveTo(cx - radius * 0.18, cy, cx, cy - radius * 0.18, cx, cy - radius);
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

      // Ornate top diamond ornament matching video F39-F50 center-top diamond crest
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(cx, yTop - s);
      ctx.lineTo(cx + s, yTop);
      ctx.lineTo(cx, yTop + s);
      ctx.lineTo(cx - s, yTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crisp star diamond dot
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

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      ctx.clearRect(0, 0, W, H);

      // Swap actual Universe content cleanly underneath while veil is at peak opacity (t ≈ 0.34, around F22!)
      if (t >= 0.34 && !swapCalledRef.current) {
        swapCalledRef.current = true;
        onMidpointSwap();
      }

      // Layer A: Deep Midnight Indigo Backdrop Veil
      // F14..F18 (t=0..0.16): quickly fades up to opaque cover
      // F18..F28 (t=0.16..0.44): solid dark curtain
      // F28..F40 (t=0.44..0.72): smoothly fades away revealing new page underneath!
      let veilAlpha = 0;
      if (t < 0.16) {
        veilAlpha = clamp01(t / 0.16);
      } else if (t < 0.42) {
        veilAlpha = 1;
      } else if (t < 0.72) {
        const u = (t - 0.42) / 0.30;
        veilAlpha = 1 - u * u * (3 - 2 * u); // smooth ease fade reveal
      }

      if (veilAlpha > 0.005) {
        ctx.save();
        ctx.globalAlpha = veilAlpha;
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, "#12162b");
        bgGrad.addColorStop(0.5, "#191b34");
        bgGrad.addColorStop(1, "#0d1020");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Layer B: Soft Vertical Aurora Curtain Columns (visible F16..F37)
      let auroraStrength = 0;
      if (t >= 0.06 && t <= 0.74) {
        if (t < 0.24) auroraStrength = (t - 0.06) / 0.18;
        else if (t < 0.46) auroraStrength = 1;
        else auroraStrength = 1 - (t - 0.46) / 0.28;
      }

      if (auroraStrength > 0.01) {
        for (const col of auroraCols) {
          const yOff = col.yStart + col.vy * t;
          const grad = ctx.createLinearGradient(col.x, yOff, col.x, yOff + H);
          const [r, g, b] = col.rgb;
          const a = col.alphaPeak * auroraStrength;
          grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
          grad.addColorStop(0.22, `rgba(${r},${g},${b},${a * 0.8})`);
          grad.addColorStop(0.55, `rgba(${r},${g},${b},${a})`);
          grad.addColorStop(0.82, `rgba(${r},${g},${b},${a * 0.6})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

          ctx.fillStyle = grad;
          ctx.fillRect(col.x, 0, col.w, H);
        }
      }

      // Layer C: Thin Vertical Rising/Falling Light Needles & Translucent Violet Vertical Bars (F24..F45)
      for (const st of verticalStreaks) {
        const lt = (t - st.tStart) / st.tDur;
        if (lt < 0 || lt > 1) continue;
        const fade = Math.sin(lt * Math.PI);
        const curY = st.y0 + st.dir * st.speed * lt;

        if (st.isWhiteNeedle) {
          const nGrad = ctx.createLinearGradient(st.x, curY, st.x, curY + st.h);
          nGrad.addColorStop(0, "rgba(255,255,255,0)");
          nGrad.addColorStop(0.5, `rgba(255,255,255,${0.9 * fade})`);
          nGrad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = nGrad;
          ctx.fillRect(st.x, curY, st.w, st.h);
        } else {
          const [r, g, b] = st.rgb;
          const bGrad = ctx.createLinearGradient(st.x, curY, st.x, curY + st.h);
          bGrad.addColorStop(0, `rgba(${r},${g},${b},0)`);
          bGrad.addColorStop(0.45, `rgba(${r},${g},${b},${0.65 * fade})`);
          bGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = bGrad;
          ctx.fillRect(st.x, curY, st.w, st.h);
        }
      }

      // Layer D: Pure-White 4-Point Concave Sparkles (F20..F43)
      for (const sp of sparkles) {
        const lt = (t - sp.tStart) / sp.tDur;
        if (lt < 0 || lt > 1) continue;
        const pulse = Math.sin(lt * Math.PI);
        drawFourPointStar(sp.x, sp.y + sp.vy * lt, sp.size * (0.45 + 0.65 * pulse), pulse);
      }

      // Layer E: Radiant Glowing White Outer Screen Border Flash + Top-Center Diamond Crest (F37..F50)
      if (t >= 0.62) {
        const bt = (t - 0.62) / 0.38; // 0..1 across F37..F50
        // Sharp flash peak around bt=0.22 (F39-F41), then smooth fade to 0 at bt=1.0 (F50+)
        const borderAlpha = bt < 0.22 ? bt / 0.22 : Math.max(0, 1 - (bt - 0.22) / 0.78);

        if (borderAlpha > 0.01) {
          const inset = 6;
          ctx.save();
          ctx.globalAlpha = borderAlpha;
          ctx.shadowColor = paletteMode === "universe-tint" ? accentHex : "#ffffff";
          ctx.shadowBlur = 22 * borderAlpha + 6;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3.5;
          ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

          // Inner crisp second hairline edge
          ctx.shadowBlur = 0;
          ctx.strokeStyle = `rgba(255,255,255,${0.75 * borderAlpha})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(inset + 5, inset + 5, W - (inset + 5) * 2, H - (inset + 5) * 2);
          ctx.restore();

          drawTopCrest(W / 2, inset + 10, borderAlpha);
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
  }, [active, paletteMode, durationMs, accentHex, onMidpointSwap, onComplete]);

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

  const [paletteMode, setPaletteMode] = useState<TransitionPaletteMode>("exact-video");
  const [speed, setSpeed] = useState<TransitionSpeed>("exact");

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
        // Keep default items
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
      {/* Top Controls + Navigation between the 2 Lab Pages */}
      <div className="border-b border-white/10 bg-[#090812]/95 px-4 py-4">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/lab/"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75 transition hover:border-white/35 hover:text-white"
            >
              ✦ مختبر تعبئة النجوم (/lab)
            </Link>
            <span className="rounded-xl border border-white/50 bg-white/15 px-3 py-1.5 text-xs font-bold text-white">
              ▦ مختبر انتقال الصفحة الكاملة (/lab/transition)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Palette comparison */}
            {(
              [
                { id: "exact-video", label: "ألوان الفيديو الأصلية (نيلي + بنفسجي + وميض أبيض)" },
                { id: "universe-tint", label: "مزج مع لون العالم المختار" },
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

            {/* Speed selector */}
            <div className="flex items-center gap-1 rounded-xl border border-white/12 bg-black/40 p-1">
              {(
                [
                  { id: "fast", label: "سريع 0.85s" },
                  { id: "exact", label: "سرعة الفيديو 1.2s" },
                  { id: "cinematic", label: "أبطأ 1.55s" },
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
              إعادة تشغيل نفس حركة الفيديو ↻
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
                  أعمدة الضباب الرأسية + النجوم الرباعية + خيوط النور الصاعدة + ومضة الإطار الأبيض والماسة العلوية كما في الفيديو تماماً.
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

      {/* Full-Screen Viewport Overlay matching Frames F14..F50 */}
      <ExactVideoTransitionOverlay
        active={isTransitioning}
        paletteMode={paletteMode}
        durationMs={SPEED_MS[speed]}
        accentHex={targetUniverse.accentHex}
        onMidpointSwap={handleMidpointSwap}
        onComplete={handleComplete}
      />
    </div>
  );
}
