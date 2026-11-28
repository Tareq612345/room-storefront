/**
 * @file src/modules/animations-lab/components/TransitionsLabClient.tsx
 * @purpose Isolated Full-Screen Page Transition Sandbox (/lab/transitions/):
 *   Tests 4 screen-filling transitions (including Staggered Shimmering Grid Tiles & RA Star Portal Expansion)
 *   triggered directly from the exact RA.ai 5-star horizon header to switch between the 5 Worlds cleanly.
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
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

type TransitionMode = "tile-shimmer" | "star-portal" | "prism-cascade" | "horizon-curtain";
type SpeedPreset = "fast" | "balanced" | "cinematic";

interface WorldProfile {
  slot: StarSlotKey;
  slug: string;
  title: string;
  tagline: string;
  accent: string;
  badge: string;
  cards: ReadonlyArray<{ name: string; price: string; tag: string }>;
}

interface LabUniverseNode {
  id: string;
  slug: string;
  name: string;
  iconPngUrl: string | null;
}

const SPEED_MS: Record<SpeedPreset, { coverAt: number; total: number; label: string }> = {
  fast: { coverAt: 260, total: 580, label: "سريع (580ms)" },
  balanced: { coverAt: 400, total: 880, label: "متوازن (880ms)" },
  cinematic: { coverAt: 540, total: 1180, label: "سينمائي (1180ms)" },
};

const WORLD_PROFILES: Record<StarSlotKey, WorldProfile> = {
  s1: {
    slot: "s1",
    slug: "anime",
    title: "Anime & Manga Vault",
    tagline: "إصدارات محدودة ومجسمات مضيئة بلمسات يابانية أصيلة",
    accent: "#a855f7",
    badge: "عالم #1 · ANIME",
    cards: [
      { name: "Katana Neon Wall Frame", price: "2,450 EGP", tag: "Limited" },
      { name: "Akatsuki LED Desk Lamp", price: "1,190 EGP", tag: "Best Seller" },
      { name: "Mecha Acrylic Display", price: "1,850 EGP", tag: "New Drop" },
    ],
  },
  s2: {
    slot: "s2",
    slug: "cars",
    title: "Cars & Garage Universe",
    tagline: "قطع ديكور لعشاق السرعة والسيارات الرياضية الكلاسيكية والحديثة",
    accent: "#ef4444",
    badge: "عالم #2 · CARS",
    cards: [
      { name: "GT3 Telemetry Wall Clock", price: "2,200 EGP", tag: "Track Spec" },
      { name: "Turbo Alloy Desk Sculpture", price: "1,650 EGP", tag: "CNC Metal" },
      { name: "Carbon Pit-Lane Tray", price: "890 EGP", tag: "Carbon" },
    ],
  },
  c: {
    slot: "c",
    slug: "home",
    title: "ROOM Flagship Home",
    tagline: "البوابة الرئيسية الجامعة لكل العوالم المختارة وتجهيزات الغرف الفاخرة",
    accent: "#ffffff",
    badge: "الرئيسية · RM CORE",
    cards: [
      { name: "ROOM Signature Starter Kit", price: "4,900 EGP", tag: "Flagship" },
      { name: "Obsidian Desk Mat XL", price: "950 EGP", tag: "Core" },
      { name: "Ambient Horizon Light Bar", price: "1,750 EGP", tag: "Studio" },
    ],
  },
  s4: {
    slot: "s4",
    slug: "gaming",
    title: "Gaming & Esports Arena",
    tagline: "تجهيزات إضاءة ومساحات لعب احترافية بأعلى دقة بصرية",
    accent: "#22d3ee",
    badge: "عالم #4 · GAMING",
    cards: [
      { name: "Cyber Grid Pegboard Pro", price: "2,800 EGP", tag: "RGB Sync" },
      { name: "Headset Monolith Stand", price: "1,150 EGP", tag: "Aluminum" },
      { name: "Pixel Matrix Desk Clock", price: "1,590 EGP", tag: "HUD" },
    ],
  },
  s5: {
    slot: "s5",
    slug: "setup",
    title: "Minimalist Tech Studio",
    tagline: "تنظيم المكاتب الراقية والخامات المعدنية الهادئة والإكسسوارات المعمارية",
    accent: "#eab308",
    badge: "عالم #5 · STUDIO",
    cards: [
      { name: "Monolith MagSafe Dock", price: "1,950 EGP", tag: "Anodized" },
      { name: "Walnut Monitor Riser", price: "2,600 EGP", tag: "Craft" },
      { name: "Modular Cable Spine", price: "680 EGP", tag: "Clean" },
    ],
  },
};

const TILE_COLS = 8;
const TILE_ROWS = 5;
const TOTAL_TILES = TILE_COLS * TILE_ROWS;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 255;
  const g = parseInt(full.slice(2, 4), 16) || 255;
  const b = parseInt(full.slice(4, 6), 16) || 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
    ? "drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] drop-shadow-[0_0_8px_rgba(255,255,255,0.7)] scale-110"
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

export function TransitionsLabClient() {
  const uid = useId().replace(/:/g, "");
  const [nodes, setNodes] = useState<LabUniverseNode[]>([
    { id: "d1", slug: "cars", name: "Cars", iconPngUrl: null },
    { id: "d2", slug: "gaming", name: "Gaming", iconPngUrl: null },
    { id: "d3", slug: "anime", name: "Anime", iconPngUrl: null },
  ]);

  const [mode, setMode] = useState<TransitionMode>("tile-shimmer");
  const [speed, setSpeed] = useState<SpeedPreset>("balanced");
  const [activeSlot, setActiveSlot] = useState<StarSlotKey>("c");
  const [phase, setPhase] = useState<"idle" | "covering" | "revealing">("idle");
  const [transitionAccent, setTransitionAccent] = useState<string>("#a855f7");
  const [originPct, setOriginPct] = useState<{ x: number; y: number }>({ x: 50, y: 20 });
  const [targetLabel, setTargetLabel] = useState<string>("");
  const [overlayNonce, setOverlayNonce] = useState<number>(0);

  const timersRef = useRef<number[]>([]);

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
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const navigateToWorld = useCallback(
    (slot: StarSlotKey, el?: HTMLElement | null) => {
      clearTimers();

      if (el && typeof window !== "undefined") {
        const rect = el.getBoundingClientRect();
        const px = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
        const py = ((rect.top + rect.height / 2) / window.innerHeight) * 100;
        setOriginPct({
          x: Math.max(4, Math.min(96, px)),
          y: Math.max(4, Math.min(96, py)),
        });
      }

      const targetWorld = WORLD_PROFILES[slot];
      const timing = SPEED_MS[speed];
      setTransitionAccent(targetWorld.accent);
      setTargetLabel(targetWorld.title);
      setOverlayNonce((n) => n + 1);
      setPhase("covering");

      const tSwap = window.setTimeout(() => {
        setActiveSlot(slot);
        setPhase("revealing");
      }, timing.coverAt);

      const tDone = window.setTimeout(() => {
        setPhase("idle");
      }, timing.total);

      timersRef.current.push(tSwap, tDone);
    },
    [speed]
  );

  const slotNodes: Record<Exclude<StarSlotKey, "c">, LabUniverseNode> = useMemo(() => {
    if (nodes.length >= 4) {
      return { s1: nodes[0]!, s2: nodes[1]!, s4: nodes[2]!, s5: nodes[3]! };
    }
    if (nodes.length === 3) {
      return { s1: nodes[2]!, s2: nodes[0]!, s4: nodes[1]!, s5: nodes[2]! };
    }
    return {
      s1: nodes[0] ?? { id: "f1", slug: "anime", name: "Anime", iconPngUrl: null },
      s2: nodes[1] ?? { id: "f2", slug: "cars", name: "Cars", iconPngUrl: null },
      s4: nodes[2] ?? { id: "f3", slug: "gaming", name: "Gaming", iconPngUrl: null },
      s5: nodes[0] ?? { id: "f4", slug: "setup", name: "Studio", iconPngUrl: null },
    };
  }, [nodes]);

  const currentWorld = WORLD_PROFILES[activeSlot];
  const activeFillPath = RA_STAR_FILL_SILHOUETTES[activeSlot];
  const activeMeta = RA_STAR_META[activeSlot];
  const totalMs = SPEED_MS[speed].total;
  const coverMs = SPEED_MS[speed].coverAt;
  const revealMs = totalMs - coverMs;

  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[#040308] text-white"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 0%, ${hexToRgba(currentWorld.accent, 0.16)}, transparent 58%)`,
      }}
    >
      <style jsx global>{`
        @keyframes trTileIn {
          0% {
            opacity: 0;
            transform: scale(0.84);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes trTileOut {
          0% {
            opacity: 1;
            transform: scale(1);
          }
          100% {
            opacity: 0;
            transform: scale(1.06);
          }
        }
        @keyframes trTileShimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        @keyframes trPortalExpand {
          0% {
            transform: translate(-50%, -50%) scale(0.05);
            opacity: 0.92;
          }
          100% {
            transform: translate(-50%, -50%) scale(22);
            opacity: 1;
          }
        }
        @keyframes trPortalDissolve {
          0% {
            transform: translate(-50%, -50%) scale(22);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(24);
            opacity: 0;
          }
        }
        @keyframes trCurtainCover {
          0% {
            transform: scaleY(0);
            opacity: 0.85;
          }
          100% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
        @keyframes trCurtainReveal {
          0% {
            transform: scaleY(1);
            opacity: 1;
          }
          100% {
            transform: scaleY(0);
            opacity: 0;
          }
        }
        @keyframes trPageEnterOnce {
          0% {
            opacity: 0.35;
            transform: translateY(10px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

      {/* FULL-SCREEN PAGE TRANSITION OVERLAY (Covers 100% viewport -> swaps page -> reveals new world cleanly) */}
      {phase !== "idle" ? (
        <div
          key={overlayNonce}
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          aria-hidden="true"
        >
          {/* Mode 1 & Mode 3: Full-Screen Shimmering Grid Tiles / Prism Cascade */}
          {mode === "tile-shimmer" || mode === "prism-cascade" ? (
            <div
              className="grid h-full w-full"
              style={{
                gridTemplateColumns: `repeat(${TILE_COLS}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${TILE_ROWS}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: TOTAL_TILES }).map((_, idx) => {
                const col = idx % TILE_COLS;
                const row = Math.floor(idx / TILE_COLS);
                const delay =
                  mode === "prism-cascade"
                    ? (col + row) * 18
                    : Math.abs(col - 3.5) * 20 + Math.abs(row - 2) * 18;
                const isCovering = phase === "covering";

                return (
                  <div
                    key={idx}
                    style={{
                      background:
                        mode === "prism-cascade"
                          ? `linear-gradient(135deg, #0b0914 0%, ${hexToRgba(transitionAccent, 0.28)} 50%, rgba(255,255,255,0.16) 100%)`
                          : `linear-gradient(110deg, #0a0912 25%, ${hexToRgba(transitionAccent, 0.26)} 50%, rgba(255,255,255,0.14) 55%, #0a0912 80%)`,
                      backgroundSize: "240% 100%",
                      border: `1px solid ${hexToRgba(transitionAccent, mode === "prism-cascade" ? 0.28 : 0.14)}`,
                      backdropFilter: mode === "prism-cascade" ? "blur(10px)" : undefined,
                      animation: isCovering
                        ? `trTileIn ${Math.round(coverMs * 0.65)}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms both, trTileShimmer ${coverMs}ms ease-out ${delay}ms both`
                        : `trTileOut ${Math.round(revealMs * 0.72)}ms ease-out ${Math.round(delay * 0.65)}ms both`,
                    }}
                  />
                );
              })}
            </div>
          ) : null}

          {/* Mode 2: Full-Screen Expanding 4-Point RA Star Portal from Exact Star Coordinates */}
          {mode === "star-portal" ? (
            <div
              style={{
                left: `${originPct.x}%`,
                top: `${originPct.y}%`,
                width: "140px",
                height: "140px",
                animation:
                  phase === "covering"
                    ? `trPortalExpand ${coverMs}ms cubic-bezier(0.45,0,0.2,1) forwards`
                    : `trPortalDissolve ${revealMs}ms ease-out forwards`,
              }}
              className="absolute"
            >
              <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                <defs>
                  <radialGradient id={`portal-grad-${uid}`} cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="38%" stopColor="#cbd5e1" />
                    <stop offset="75%" stopColor={transitionAccent} />
                    <stop offset="100%" stopColor="#05040a" />
                  </radialGradient>
                </defs>
                <path
                  d="M50 0 C52 38, 62 48, 100 50 C62 52, 52 62, 50 100 C48 62, 38 52, 0 50 C38 48, 48 38, 50 0 Z"
                  fill={`url(#portal-grad-${uid})`}
                />
              </svg>
            </div>
          ) : null}

          {/* Mode 4: Full-Screen Horizon Curtain */}
          {mode === "horizon-curtain" ? (
            <div
              style={{
                transformOrigin: `50% ${originPct.y}%`,
                background: `radial-gradient(circle at 50% ${originPct.y}%, rgba(255,255,255,0.22), ${hexToRgba(transitionAccent, 0.35)} 38%, #050409 85%)`,
                animation:
                  phase === "covering"
                    ? `trCurtainCover ${coverMs}ms cubic-bezier(0.22,1,0.36,1) forwards`
                    : `trCurtainReveal ${revealMs}ms cubic-bezier(0.22,1,0.36,1) forwards`,
              }}
              className="absolute inset-0 border-y border-white/40"
            />
          ) : null}

          {/* Center Destination World Flash Title while covered */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-opacity duration-200"
            style={{ opacity: phase === "covering" ? 1 : 0 }}
          >
            <div className="rounded-2xl border border-white/25 bg-black/75 px-6 py-3 text-center backdrop-blur-md shadow-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60">
                Entering World
              </p>
              <p className="mt-1 font-serif text-xl font-bold text-white sm:text-2xl">
                {targetLabel}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Top Sandbox Controls Strip */}
      <header className="border-b border-white/10 bg-[#090812]/95 px-4 py-4">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div dir="rtl" className="text-right">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-[11px] font-semibold text-white/80">
                معمل انتقالات ملء الشاشة · /lab/transitions
              </span>
              <Link
                href="/lab/"
                className="rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-0.5 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                ← معمل النجوم (/lab)
              </Link>
              <Link
                href="/lab/transition/"
                className="rounded-full border border-white/25 bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-white/90 transition hover:border-white/50"
              >
                ▦ معمل موجة الفيديو (/lab/transition)
              </Link>
            </div>
            <h1 className="mt-1.5 text-lg font-bold sm:text-xl">
              تجربة أنيميشن ملء الشاشة وفتح الصفحة الجديدة للتنقل بين العوالم الـ 5
            </h1>
          </div>

          {/* Mode + Speed Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "tile-shimmer", label: "1. مربعات الشيمر (مقترح)" },
                { id: "star-portal", label: "2. نجمة RA ملء الشاشة" },
                { id: "prism-cascade", label: "3. شلال مربعات زجاجية" },
                { id: "horizon-curtain", label: "4. ستارة خط الأفق" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  mode === m.id
                    ? "border-white/60 bg-white/15 text-white"
                    : "border-white/12 bg-white/5 text-white/65 hover:border-white/30"
                }`}
              >
                {m.label}
              </button>
            ))}

            <select
              value={speed}
              onChange={(e) => setSpeed(e.target.value as SpeedPreset)}
              aria-label="سرعة الانتقال"
              className="rounded-xl border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white focus:outline-none"
            >
              {(Object.keys(SPEED_MS) as SpeedPreset[]).map((k) => (
                <option key={k} value={k}>
                  السرعة: {SPEED_MS[k].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* EXACT UNTOUCHED FULL-BLEED 5-STAR RA.ai HEADER FOR SWITCHING WORLDS */}
      <div className="relative w-full overflow-hidden pt-6 pb-3">
        <div className="flex h-[112px] min-[480px]:h-[142px] sm:h-[176px] md:h-[214px] lg:h-[246px] xl:h-[268px] w-full items-center justify-center">
          <CyberDashTrack side="left" viewBox={RA_LEFT_TRACK_VIEWBOX} segments={RA_LEFT_TRACK_DASHES} />

          <div className="relative h-full aspect-[530/215] shrink-0 select-none">
            <svg viewBox={RA_CENTER_VIEWBOX} className="block h-full w-full pointer-events-none" fill="none" aria-hidden="true">
              <defs>
                <radialGradient id={`sel-grad-${uid}`} cx="36%" cy="30%" r="76%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                  <stop offset="35%" stopColor="#e2e8f0" stopOpacity="0.78" />
                  <stop offset="75%" stopColor={currentWorld.accent} stopOpacity="0.92" />
                  <stop offset="100%" stopColor={hexToRgba(currentWorld.accent, 0.98)} />
                </radialGradient>
              </defs>

              {/* Selected star fill */}
              <path d={activeFillPath} fill={`url(#sel-grad-${uid})`} />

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

              <path
                d={activeFillPath}
                stroke={currentWorld.accent}
                strokeWidth="1.6"
                style={{ filter: `drop-shadow(0 0 8px ${currentWorld.accent})` }}
              />
              <circle cx={activeMeta.cx} cy={activeMeta.cy} r="2.2" fill="#ffffff" opacity="0" />
            </svg>

            {/* Center Star = World #3 (Main ROOM Home) */}
            <button
              type="button"
              onClick={(e) => navigateToWorld("c", e.currentTarget)}
              aria-label={WORLD_PROFILES.c.title}
              className="absolute left-1/2 top-1/2 z-10 h-[76%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none"
            />

            {/* 4 Flanking Universe Stars = Worlds #1, #2, #4, #5 */}
            {(["s1", "s2", "s4", "s5"] as const).map((slotKey) => {
              const node = slotNodes[slotKey];
              const meta = RA_STAR_META[slotKey];
              const isActive = activeSlot === slotKey;
              return (
                <button
                  key={slotKey}
                  type="button"
                  onClick={(e) => navigateToWorld(slotKey, e.currentTarget)}
                  title={WORLD_PROFILES[slotKey].title}
                  aria-label={WORLD_PROFILES[slotKey].title}
                  style={{ left: meta.leftPct }}
                  className="group absolute top-1/2 z-10 flex h-10 w-10 sm:h-14 sm:w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none"
                >
                  <LabUniverseGlyph slug={node.slug} iconPngUrl={node.iconPngUrl} isActive={isActive} />
                </button>
              );
            })}
          </div>

          <CyberDashTrack side="right" viewBox={RA_RIGHT_TRACK_VIEWBOX} segments={RA_RIGHT_TRACK_DASHES} />
        </div>
      </div>

      {/* Simulated Active World Page Content (updates inside transition!) */}
      <main
        key={activeSlot}
        style={{ animation: "trPageEnterOnce 360ms ease-out forwards" }}
        className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-2"
      >
        {/* Quick World Switcher Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {(["s1", "s2", "c", "s4", "s5"] as const).map((slotKey) => {
            const w = WORLD_PROFILES[slotKey];
            const chosen = activeSlot === slotKey;
            return (
              <button
                key={slotKey}
                type="button"
                onClick={(e) => navigateToWorld(slotKey, e.currentTarget)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  chosen
                    ? "border-white/70 bg-white/15 text-white"
                    : "border-white/12 bg-white/5 text-white/65 hover:border-white/30 hover:text-white"
                }`}
              >
                {w.badge}
              </button>
            );
          })}
        </div>

        {/* Simulated World Banner */}
        <div
          dir="rtl"
          className="rounded-3xl border border-white/12 bg-[#0a0812]/90 p-6 sm:p-8 shadow-2xl"
          style={{
            boxShadow: `0 24px 70px ${hexToRgba(currentWorld.accent, 0.14)}`,
            borderColor: hexToRgba(currentWorld.accent, 0.35),
          }}
        >
          <span
            className="inline-block rounded-full px-3 py-1 text-[11px] font-bold"
            style={{
              backgroundColor: hexToRgba(currentWorld.accent, 0.18),
              color: currentWorld.accent,
            }}
          >
            {currentWorld.badge}
          </span>
          <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
            {currentWorld.title}
          </h2>
          <p className="mt-1.5 text-sm text-white/70">{currentWorld.tagline}</p>
        </div>

        {/* Simulated World Product Grid (also resembles the shimmering cards on first appear) */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {currentWorld.cards.map((card, i) => (
            <div
              key={card.name}
              style={{
                animation: `trTileIn 380ms cubic-bezier(0.22,1,0.36,1) ${i * 75}ms both`,
                borderColor: hexToRgba(currentWorld.accent, 0.25),
              }}
              className="rounded-2xl border bg-[#0b0914]/90 p-5"
            >
              <div
                className="flex h-36 items-center justify-center rounded-xl border border-white/10"
                style={{
                  background: `radial-gradient(circle at 50% 30%, ${hexToRgba(currentWorld.accent, 0.24)}, rgba(5,4,10,0.9))`,
                }}
              >
                <span className="font-serif text-xs uppercase tracking-widest text-white/75">
                  {card.tag}
                </span>
              </div>
              <p className="mt-4 text-sm font-bold text-white">{card.name}</p>
              <p className="mt-1 text-xs font-semibold" style={{ color: currentWorld.accent }}>
                {card.price}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
