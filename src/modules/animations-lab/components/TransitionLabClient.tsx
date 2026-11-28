/**
 * @file src/modules/animations-lab/components/TransitionLabClient.tsx
 * @purpose Full-Screen Tactical Grid & Scanline Page Transition Lab (/lab/transition/):
 *   Reproduces the rectangular pixelated/scanline card reveal from the uploaded Genshin video across the full viewport (100vw x 100vh)
 *   to preview navigating between the 5 Universe stars on the Homepage before deploying to production.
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

type TransitionVariant = "tactical-grid" | "scan-curtain" | "diagonal-dissolve";
type TransitionSpeed = "fast" | "balanced" | "cinematic";

const DEFAULT_PAGES: Record<StarSlotKey, LabUniverseNode> = {
  s1: {
    id: "anime",
    slug: "anime",
    name: "Anime Universe",
    tagline: "أركيف الأنمي والقطع النادرة — إضاءات، مجسمات، وديكورات حصرية.",
    accentHex: "#a855f7",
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
    accentHex: "#ffffff",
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
    accentHex: "#f59e0b",
    iconPngUrl: null,
  },
};

const SPEED_MS: Record<TransitionSpeed, number> = {
  fast: 680,
  balanced: 920,
  cinematic: 1250,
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
    parseInt(full.slice(0, 2), 16) || 168,
    parseInt(full.slice(2, 4), 16) || 85,
    parseInt(full.slice(4, 6), 16) || 247,
  ];
}

// Deterministic pseudo-random helper [0, 1) per grid cell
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
  const gradId = `tr-fade-${side}-${uid}`;
  const maskId = `tr-mask-${side}-${uid}`;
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
 * 60fps Full-Screen Canvas Transition Overlay matching the Genshin Tactical Sweep card reveal video:
 * - Phase 1 (0 .. 0.45): Pixelated mosaic tiles + horizontal white/silver/accent digital streaks sweep across 100vw x 100vh to cover old screen.
 * - Midpoint (~0.45 .. 0.55): Screen is fully covered while new Universe page swaps underneath, flashing subtle center 4-point star crest.
 * - Phase 2 (0.55 .. 1.0): Tiles & luminous scanlines dissolve away across the entire screen, unveiling the newly opened Universe page!
 */
function FullscreenSweepOverlay({
  active,
  variant,
  durationMs,
  accentHex,
  targetName,
  onMidpointSwap,
  onComplete,
}: {
  active: boolean;
  variant: TransitionVariant;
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const [r, g, b] = hexToRgb(accentHex);
    const tileSize = W < 640 ? 28 : 42;
    const cols = Math.ceil(W / tileSize);
    const rows = Math.ceil(H / tileSize);
    const seed = Math.random() * 100;

    let rafId = 0;
    const start = performance.now();

    const getCellThreshold = (c: number, row: number, isReveal: boolean): number => {
      const nx = c / Math.max(1, cols - 1);
      const ny = row / Math.max(1, rows - 1);
      const jitter = (cellHash(c, row, seed) - 0.5) * 0.24;

      if (variant === "scan-curtain") {
        // Horizontal sweep left -> right with pixelated noisy leading band (just like video frame 00:01!)
        return Math.min(0.98, Math.max(0.02, (isReveal ? nx : nx) * 0.78 + jitter * 0.65 + 0.1));
      }
      if (variant === "diagonal-dissolve") {
        // Diagonal top-left -> bottom-right mosaic sweep
        return Math.min(0.98, Math.max(0.02, ((nx + ny) * 0.5) * 0.78 + jitter * 0.7 + 0.1));
      }
      // tactical-grid (default closest to Genshin rectangular pixel sweep):
      // Row-staggered horizontal sweep from left-to-right + micro vertical wave
      const rowNoise = (cellHash(0, row, seed + 3) - 0.5) * 0.18;
      return Math.min(0.98, Math.max(0.02, nx * 0.72 + rowNoise + jitter * 0.55 + 0.12));
    };

    const drawFourPointStar = (cx: number, cy: number, size: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(cx, cy - size);
      ctx.bezierCurveTo(cx, cy - size * 0.2, cx + size * 0.2, cy, cx + size, cy);
      ctx.bezierCurveTo(cx + size * 0.2, cy, cx, cy + size * 0.2, cx, cy + size);
      ctx.bezierCurveTo(cx, cy + size * 0.2, cx - size * 0.2, cy, cx - size, cy);
      ctx.bezierCurveTo(cx - size * 0.2, cy, cx, cy - size * 0.2, cx, cy - size);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      ctx.clearRect(0, 0, W, H);

      if (t >= 0.48 && !swapCalledRef.current) {
        swapCalledRef.current = true;
        onMidpointSwap();
      }

      const isCover = t < 0.45;
      const isHold = t >= 0.45 && t <= 0.56;
      const localP = isCover ? t / 0.45 : isHold ? 1 : (t - 0.56) / 0.44;

      if (isHold) {
        // Full opaque screen cover + crisp glowing grid tint & center 4-point star crest
        ctx.fillStyle = "#040309";
        ctx.fillRect(0, 0, W, H);

        // Subtle mosaic shimmer backdrop across full screen
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.14)`;
        ctx.lineWidth = 1;
        for (let c = 0; c < cols; c++) {
          for (let row = 0; row < rows; row++) {
            const hVal = cellHash(c, row, seed);
            if (hVal > 0.76) {
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(hVal - 0.72) * 0.35})`;
              ctx.fillRect(c * tileSize, row * tileSize, tileSize - 1, tileSize - 1);
            }
          }
        }

        // Brief crisp center 4-point star + target world label
        const holdAlpha = Math.sin(((t - 0.45) / 0.11) * Math.PI);
        drawFourPointStar(W / 2, H / 2 - 18, 22, 0.9 * holdAlpha + 0.1);
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = "#ffffff";
        ctx.font = "600 15px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(targetName.toUpperCase(), W / 2, H / 2 + 24);
        ctx.restore();
      } else {
        // Draw tile matrix (covering on phase 1, uncovering on phase 2!)
        for (let c = 0; c < cols; c++) {
          for (let row = 0; row < rows; row++) {
            const thresh = getCellThreshold(c, row, !isCover);
            const distFromFront = isCover ? localP - thresh : thresh - localP;

            if (distFromFront > 0) {
              // Solid dark tile concealing background
              const edgeGlow = distFromFront < 0.11;
              if (edgeGlow) {
                const intensity = 1 - distFromFront / 0.11;
                const isBrightWhite = cellHash(c, row, seed + 9) > 0.55;
                ctx.fillStyle = isBrightWhite
                  ? `rgba(255, 255, 255, ${0.42 * intensity + 0.15})`
                  : `rgba(${r}, ${g}, ${b}, ${0.55 * intensity + 0.18})`;
                ctx.fillRect(c * tileSize, row * tileSize, tileSize + 0.5, tileSize + 0.5);

                // Crisp pixel border spark
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.75 * intensity})`;
                ctx.lineWidth = 1;
                ctx.strokeRect(c * tileSize + 0.5, row * tileSize + 0.5, tileSize - 1, tileSize - 1);
              } else {
                ctx.fillStyle = "#040309";
                ctx.fillRect(c * tileSize, row * tileSize, tileSize + 0.5, tileSize + 0.5);
              }
            } else if (distFromFront > -0.14) {
              // Luminous horizontal speed-scanline streaks right on the leading edge (exact video look!)
              const streakStrength = 1 - Math.abs(distFromFront) / 0.14;
              const hRand = cellHash(c, row, seed + 17);
              if (hRand > 0.38) {
                const barH = hRand > 0.8 ? 3.5 : 1.5;
                const barW = tileSize * (0.65 + hRand * 1.45);
                const yOff = tileSize * cellHash(row, c, seed + 23);
                ctx.fillStyle =
                  hRand > 0.72
                    ? `rgba(255, 255, 255, ${0.88 * streakStrength})`
                    : `rgba(${r}, ${g}, ${b}, ${0.85 * streakStrength})`;
                ctx.fillRect(c * tileSize - barW * 0.25, row * tileSize + yOff, barW, barH);
              }
            }
          }
        }

        // Extra bright horizontal leading sweep line in scan-curtain & tactical-grid modes
        if (variant === "scan-curtain") {
          const beamX = localP * W;
          const grad = ctx.createLinearGradient(beamX - 42, 0, beamX + 18, 0);
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.55)`);
          grad.addColorStop(1, "rgba(255,255,255,0.92)");
          ctx.fillStyle = grad;
          ctx.fillRect(beamX - 42, 0, 60, H);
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
  }, [active, variant, durationMs, accentHex, targetName, onMidpointSwap, onComplete]);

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

  const [variant, setVariant] = useState<TransitionVariant>("tactical-grid");
  const [speed, setSpeed] = useState<TransitionSpeed>("balanced");

  useEffect(() => {
    const applyUniverses = (list: Array<{ id: string; slug: string; name: string; tagline?: string; accentColor?: string | null; iconPngUrl: string | null }>) => {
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
        // fallback defaults remain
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
            {/* Variant selector */}
            {(
              [
                { id: "tactical-grid", label: "شبكة + خطوط الفيديو (Tactical Grid)" },
                { id: "scan-curtain", label: "ستارة مسح ضوئية (Scan Curtain)" },
                { id: "diagonal-dissolve", label: "انتشار قطري (Diagonal)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVariant(opt.id)}
                className={`rounded-xl border px-3 py-1.5 font-semibold transition ${
                  variant === opt.id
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
                  { id: "fast", label: "سريع 0.68s" },
                  { id: "balanced", label: "متوسط 0.92s" },
                  { id: "cinematic", label: "سينمائي 1.25s" },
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
              {/* Subtle settled glow highlight on the currently open star */}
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

            {/* Center RM Home Star */}
            <button
              type="button"
              onClick={() => triggerUniverseSwitch("c")}
              aria-label="ROOM Home"
              className="absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            />

            {/* 4 Flanking Stars */}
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
              إعادة تجربة الانتقال على هذه الصفحة ↻
            </button>
          </div>

          {/* Sample Showcase Mock Cards simulating real page content swaps */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[1, 2, 3].map((card) => (
              <div
                key={card}
                className="rounded-2xl border border-white/10 bg-black/45 p-5"
              >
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
                  محتوى تجريبي يتغيّر لحظة امتلاء الشاشة بالكامل بأنيميشن المربعات والخطوط ثم ينكشف بهذه الصفحة الجديدة.
                </p>
              </div>
            ))}
          </div>

          {/* Quick Star Buttons below too for convenience */}
          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
            <span className="text-xs text-white/55">أو اضغط سريعاً للتبديل بين الصفحات الـ 5:</span>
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

      {/* Full-Screen Viewport Overlay (100vw x 100vh) */}
      <FullscreenSweepOverlay
        active={isTransitioning}
        variant={variant}
        durationMs={SPEED_MS[speed]}
        accentHex={targetUniverse.accentHex}
        targetName={targetUniverse.name}
        onMidpointSwap={handleMidpointSwap}
        onComplete={handleComplete}
      />
    </div>
  );
}
