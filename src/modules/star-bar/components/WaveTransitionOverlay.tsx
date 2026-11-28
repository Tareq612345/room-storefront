/**
 * @file src/modules/star-bar/components/WaveTransitionOverlay.tsx
 * @purpose Ultra-lightweight 60fps Wave Page Transition Canvas & Root Provider:
 *   - Uses pre-baked offscreen sprite canvases ONCE per transition (0 per-frame gradient allocations, 0 per-frame shadowBlur calls).
 *   - Supports configurable 3 speeds (fast/normal/slow), 3 lightness tiers (feather/balanced/rich), and live StarBarConfig sync.
 *   - Persists in RootLayout across Next.js route changes so world navigation sweeps smoothly without unmounting mid-wave.
 */

"use client";

import type { StarSlotKey } from "@modules/universes/components/raVectorData";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  fetchResolvedStarBarSnapshot,
  getCachedStarBarConfig,
} from "../client-api";
import {
  ACTIVE_STAR_SLOT_STORAGE_KEY,
  STAR_BAR_LOCAL_STORAGE_KEY,
  STAR_BAR_UPDATE_EVENT,
  WAVE_LIGHTNESS_MAP,
  WAVE_TRANSITION_SPEED_MAP,
  buildDefaultStarBarConfig,
  normalizeHex,
  parseHexRgb,
  type WaveLightnessSpec,
} from "../helpers";
import type { StarBarConfig, WavePaletteMode } from "../schema";

export interface WaveTransitionCanvasProps {
  active: boolean;
  durationMs: number;
  swapAtT?: number;
  accentHex: string;
  paletteMode: WavePaletteMode;
  lightnessSpec: Pick<
    WaveLightnessSpec,
    | "grayDesktop"
    | "grayMobile"
    | "whiteDesktop"
    | "whiteMobile"
    | "sparkles"
    | "maxDpr"
    | "veilPeak"
    | "grayAlphaMin"
    | "grayAlphaSpan"
    | "ribbonMinW"
    | "ribbonSpanW"
  >;
  zIndexClass?: string;
  onMidpointSwap: () => void;
  onComplete: () => void;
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
  c.width = withGlow ? 12 : 3;
  c.height = 128;
  const x = c.getContext("2d");
  if (x) {
    if (withGlow) {
      const hg = x.createLinearGradient(0, 0, 12, 0);
      hg.addColorStop(0, "rgba(255,255,255,0)");
      hg.addColorStop(0.36, "rgba(255,255,255,0.45)");
      hg.addColorStop(0.5, "rgba(255,255,255,1)");
      hg.addColorStop(0.64, "rgba(255,255,255,0.45)");
      hg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = hg;
      x.fillRect(0, 0, 12, 128);
    } else {
      x.fillStyle = "#ffffff";
      x.fillRect(0, 0, 3, 128);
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
  c.width = 40;
  c.height = 40;
  const x = c.getContext("2d");
  if (x) {
    const cx = 20;
    const cy = 20;
    const rad = 13;
    x.shadowColor = "rgba(255,255,255,0.95)";
    x.shadowBlur = 6;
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

function createWaveBandSprite(
  veilPeak: number,
  midRgb: string
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 2;
  c.height = 256;
  const x = c.getContext("2d");
  if (x) {
    const gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(18,20,30,0)");
    gr.addColorStop(0.32, `rgba(20,23,36,${veilPeak * 0.92})`);
    gr.addColorStop(0.5, `rgba(${midRgb},${veilPeak * 0.45})`);
    gr.addColorStop(0.72, `rgba(18,20,30,${veilPeak})`);
    gr.addColorStop(1, "rgba(18,20,30,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, 2, 256);
  }
  return c;
}

function createCrestSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 52;
  c.height = 52;
  const x = c.getContext("2d");
  if (x) {
    const cx = 26;
    const cy = 26;
    const s = 12;
    x.shadowColor = "#ffffff";
    x.shadowBlur = 12;
    x.strokeStyle = "#ffffff";
    x.fillStyle = "#14182b";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(cx, cy - s);
    x.lineTo(cx + s, cy);
    x.lineTo(cx, cy + s);
    x.lineTo(cx - s, cy);
    x.closePath();
    x.fill();
    x.stroke();

    x.shadowBlur = 0;
    x.fillStyle = "#ffffff";
    x.beginPath();
    x.moveTo(cx, cy - 5);
    x.lineTo(cx + 5, cy);
    x.lineTo(cx, cy + 5);
    x.lineTo(cx - 5, cy);
    x.closePath();
    x.fill();
  }
  return c;
}

/**
 * Pure zero-allocation-per-frame Wave Canvas renderer shared between Storefront RootLayout,
 * Admin Studio Live Preview, and Animations Lab.
 */
export function WaveTransitionCanvas({
  active,
  durationMs,
  swapAtT = 0.36,
  accentHex,
  paletteMode,
  lightnessSpec,
  zIndexClass = "z-[9998]",
  onMidpointSwap,
  onComplete,
}: WaveTransitionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swapCalledRef = useRef(false);
  const doneCalledRef = useRef(false);
  const callbacksRef = useRef({ onMidpointSwap, onComplete });
  callbacksRef.current = { onMidpointSwap, onComplete };

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx =
      canvas.getContext("2d", { alpha: true, desynchronized: true }) ??
      canvas.getContext("2d");
    if (!ctx) return;

    swapCalledRef.current = false;
    doneCalledRef.current = false;

    const dpr = Math.min(window.devicePixelRatio || 1, lightnessSpec.maxDpr);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * dpr));
    canvas.height = Math.max(1, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const [ar, ag, ab] = parseHexRgb(normalizeHex(accentHex));
    const midColor = paletteMode === "universe-tint" ? `${ar},${ag},${ab}` : "120,126,150";

    // Pre-bake ALL gradients & glows ONCE before frame loop starts
    const graySprites = [
      createGrayRibbonSprite(118, 124, 148),
      createGrayRibbonSprite(154, 160, 184),
      createGrayRibbonSprite(82, 86, 108),
      createGrayRibbonSprite(ar, ag, ab),
    ];
    const whitePlainSprite = createWhiteThreadSprite(false);
    const whiteGlowSprite = createWhiteThreadSprite(true);
    const sparkleSprite = createSparkleSprite();
    const bandSprite = createWaveBandSprite(lightnessSpec.veilPeak, midColor);
    const crestSprite = createCrestSprite();

    let seed = 8841;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const numGray = W < 640 ? lightnessSpec.grayMobile : lightnessSpec.grayDesktop;
    const grayRibbons = Array.from({ length: numGray }, (_, i) => {
      const x = (i / Math.max(1, numGray)) * W + (rand() - 0.5) * 26;
      const wavePhase = Math.sin((x / Math.max(1, W)) * Math.PI * 2.2 + 0.5) * 0.06;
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
        w: lightnessSpec.ribbonMinW + rand() * lightnessSpec.ribbonSpanW,
        h: H * (0.20 + rand() * 0.34),
        startY: H * (0.80 + rand() * 0.56),
        travelY: H * (1.28 + rand() * 0.66),
        delay: Math.max(0, 0.015 + rand() * 0.24 + wavePhase),
        dur: 0.42 + rand() * 0.27,
        alpha: lightnessSpec.grayAlphaMin + rand() * lightnessSpec.grayAlphaSpan,
        spriteIdx,
      };
    });

    const numWhite = W < 640 ? lightnessSpec.whiteMobile : lightnessSpec.whiteDesktop;
    const whiteThreads = Array.from({ length: numWhite }, (_, i) => {
      const x = W * (0.01 + rand() * 0.98);
      const wavePhase = Math.sin((x / Math.max(1, W)) * Math.PI * 2.2 + 0.5) * 0.05;
      return {
        x,
        w: 0.8 + rand() * 1.5,
        h: 46 + rand() * 145,
        startY: H * (0.84 + rand() * 0.52),
        travelY: H * (1.35 + rand() * 0.72),
        delay: Math.max(0, 0.03 + rand() * 0.28 + wavePhase),
        dur: 0.35 + rand() * 0.27,
        alpha: 0.62 + rand() * 0.36,
        heroGlow: i % 5 === 0,
      };
    });

    const sparkles = Array.from({ length: lightnessSpec.sparkles }, () => ({
      x: W * (0.04 + rand() * 0.92),
      startY: H * (0.32 + rand() * 0.56),
      rise: 55 + rand() * 94,
      size: 4 + rand() * 7.2,
      delay: 0.12 + rand() * 0.32,
      dur: 0.28 + rand() * 0.21,
    }));

    const finishSafely = () => {
      if (!swapCalledRef.current) {
        swapCalledRef.current = true;
        callbacksRef.current.onMidpointSwap();
      }
      if (!doneCalledRef.current) {
        doneCalledRef.current = true;
        ctx.clearRect(0, 0, W, H);
        callbacksRef.current.onComplete();
      }
    };

    let rafId = 0;
    const start = performance.now();
    // Safety guard in case rAF is throttled in a backgrounded tab
    const safetyTimer = window.setTimeout(finishSafely, durationMs + 500);

    const tick = (now: number) => {
      if (doneCalledRef.current) return;
      const t = Math.min(1, (now - start) / durationMs);
      ctx.clearRect(0, 0, W, H);

      if (t >= swapAtT && !swapCalledRef.current) {
        swapCalledRef.current = true;
        callbacksRef.current.onMidpointSwap();
      }

      // 1) Misty rising wave horizon veil via pre-baked 2x256 sprite
      const waveFrontY = H * (1.15 - t * 1.48);
      const bandTop = waveFrontY - H * 0.24;
      const bandH = H * 0.48;
      const waveStrength =
        t < 0.14 ? t / 0.14 : t < 0.58 ? 1 : Math.max(0, 1 - (t - 0.58) / 0.25);

      if (waveStrength > 0.01) {
        ctx.globalAlpha = waveStrength;
        ctx.drawImage(bandSprite, 0, bandTop, W, bandH);
      }

      // 2) Upward translucent gray ribbons
      for (let i = 0; i < grayRibbons.length; i++) {
        const rib = grayRibbons[i]!;
        const lt = (t - rib.delay) / rib.dur;
        if (lt < 0 || lt > 1) continue;
        const oneMinus = 1 - lt;
        const easeOut = 1 - oneMinus * Math.sqrt(oneMinus);
        const curY = rib.startY - rib.travelY * easeOut;
        const envAlpha = Math.sin(lt * Math.PI) * rib.alpha;
        if (envAlpha <= 0.008) continue;

        ctx.globalAlpha = envAlpha;
        ctx.drawImage(graySprites[rib.spriteIdx]!, rib.x, curY, rib.w, rib.h);
      }

      // 3) Razor-thin luminous white threads
      for (let i = 0; i < whiteThreads.length; i++) {
        const th = whiteThreads[i]!;
        const lt = (t - th.delay) / th.dur;
        if (lt < 0 || lt > 1) continue;
        const curY = th.startY - th.travelY * Math.pow(lt, 0.88);
        const envAlpha = Math.sin(lt * Math.PI) * th.alpha;
        if (envAlpha <= 0.012) continue;

        ctx.globalAlpha = envAlpha;
        if (th.heroGlow) {
          ctx.drawImage(whiteGlowSprite, th.x - th.w * 2.2, curY, th.w * 5.2, th.h);
        } else {
          ctx.drawImage(whitePlainSprite, th.x, curY, Math.max(1.5, th.w), th.h);
        }
      }

      // 4) 4-point sparkles via cached sprite
      for (let i = 0; i < sparkles.length; i++) {
        const sp = sparkles[i]!;
        const lt = (t - sp.delay) / sp.dur;
        if (lt < 0 || lt > 1) continue;
        const pulse = Math.sin(lt * Math.PI);
        const drawSz = sp.size * (0.45 + 0.65 * pulse) * 2.7;
        const cy = sp.startY - sp.rise * lt;
        ctx.globalAlpha = pulse;
        ctx.drawImage(
          sparkleSprite,
          sp.x - drawSz * 0.5,
          cy - drawSz * 0.5,
          drawSz,
          drawSz
        );
      }

      // 5) Crisp closing white frame flash & pre-baked diamond crest (0 shadowBlur calls)
      if (t >= 0.68) {
        const bt = (t - 0.68) / 0.32;
        const borderAlpha =
          bt < 0.24 ? bt / 0.24 : Math.max(0, 1 - (bt - 0.24) / 0.76);
        if (borderAlpha > 0.01) {
          const inset = 6;
          // Soft outer tint stroke replacing heavy Gaussian blur
          ctx.globalAlpha = borderAlpha * 0.26;
          ctx.strokeStyle = paletteMode === "universe-tint" ? accentHex : "#ffffff";
          ctx.lineWidth = 7;
          ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

          // Primary crisp white border
          ctx.globalAlpha = borderAlpha;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.4;
          ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

          ctx.globalAlpha = borderAlpha * 0.68;
          ctx.lineWidth = 1;
          ctx.strokeRect(
            inset + 5,
            inset + 5,
            W - (inset + 5) * 2,
            H - (inset + 5) * 2
          );

          ctx.globalAlpha = borderAlpha;
          ctx.drawImage(crestSprite, W * 0.5 - 26, inset + 10 - 26, 52, 52);
        }
      }

      ctx.globalAlpha = 1;

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishSafely();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
    };
  }, [active, durationMs, swapAtT, accentHex, paletteMode, lightnessSpec]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ willChange: "transform", transform: "translateZ(0)" }}
      className={`pointer-events-none fixed inset-0 ${zIndexClass} h-full w-full`}
    />
  );
}

interface TriggerNavigationParams {
  href: string;
  targetSlot: StarSlotKey;
  accentHex: string;
}

interface WaveTransitionContextValue {
  config: StarBarConfig;
  activeSlotHint: StarSlotKey | null;
  isTransitioning: boolean;
  triggerNavigation: (params: TriggerNavigationParams) => void;
  setActiveSlotHint: (slot: StarSlotKey | null) => void;
}

const WaveTransitionContext = createContext<WaveTransitionContextValue | null>(
  null
);

export function WaveTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [config, setConfig] = useState<StarBarConfig>(() =>
    buildDefaultStarBarConfig()
  );
  const [activeSlotHint, setActiveSlotHint] = useState<StarSlotKey | null>(null);
  const [activeWave, setActiveWave] = useState<{
    nonce: number;
    href: string;
    accentHex: string;
  } | null>(null);

  // Hydrate cached config immediately + fetch remote Supabase config once + listen for Admin updates
  useEffect(() => {
    const cached = getCachedStarBarConfig();
    if (cached) {
      setConfig(cached);
    }
    try {
      const storedSlot = sessionStorage.getItem(ACTIVE_STAR_SLOT_STORAGE_KEY);
      if (
        storedSlot === "s1" ||
        storedSlot === "s2" ||
        storedSlot === "c" ||
        storedSlot === "s4" ||
        storedSlot === "s5"
      ) {
        setActiveSlotHint(storedSlot);
      }
    } catch {
      // Ignore storage access errors
    }

    let mounted = true;
    (async () => {
      try {
        const snap = await fetchResolvedStarBarSnapshot();
        if (mounted) {
          setConfig(snap.config);
        }
      } catch {
        // Keep cached/default
      }
    })();

    const onUpdated = (e: Event) => {
      const custom = e as CustomEvent<StarBarConfig>;
      if (custom.detail) {
        setConfig(custom.detail);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STAR_BAR_LOCAL_STORAGE_KEY) {
        const next = getCachedStarBarConfig();
        if (next) setConfig(next);
      }
    };

    window.addEventListener(STAR_BAR_UPDATE_EVENT, onUpdated);
    window.addEventListener("storage", onStorage);
    return () => {
      mounted = false;
      window.removeEventListener(STAR_BAR_UPDATE_EVENT, onUpdated);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const persistSlotHint = useCallback((slot: StarSlotKey | null) => {
    setActiveSlotHint(slot);
    if (typeof window === "undefined") return;
    try {
      if (slot) {
        sessionStorage.setItem(ACTIVE_STAR_SLOT_STORAGE_KEY, slot);
      } else {
        sessionStorage.removeItem(ACTIVE_STAR_SLOT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const triggerNavigation = useCallback(
    ({ href, targetSlot, accentHex }: TriggerNavigationParams) => {
      persistSlotHint(targetSlot);
      router.prefetch(href);

      if (!config.transitionEnabled) {
        router.push(href);
        return;
      }

      setActiveWave({
        nonce: Date.now(),
        href,
        accentHex,
      });
    },
    [config.transitionEnabled, persistSlotHint, router]
  );

  const handleMidpointSwap = useCallback(() => {
    if (!activeWave) return;
    router.push(activeWave.href);
  }, [activeWave, router]);

  const handleComplete = useCallback(() => {
    setActiveWave(null);
  }, []);

  const waveTiming = WAVE_TRANSITION_SPEED_MAP[config.transitionSpeed];
  const lightnessSpec = WAVE_LIGHTNESS_MAP[config.transitionLightness];

  const contextValue = useMemo<WaveTransitionContextValue>(
    () => ({
      config,
      activeSlotHint,
      isTransitioning: Boolean(activeWave),
      triggerNavigation,
      setActiveSlotHint: persistSlotHint,
    }),
    [config, activeSlotHint, activeWave, triggerNavigation, persistSlotHint]
  );

  return (
    <WaveTransitionContext.Provider value={contextValue}>
      {children}
      <WaveTransitionCanvas
        key={activeWave?.nonce ?? 0}
        active={Boolean(activeWave)}
        durationMs={waveTiming.durationMs}
        swapAtT={waveTiming.swapAtT}
        accentHex={activeWave?.accentHex ?? "#8b6eff"}
        paletteMode={config.transitionPalette}
        lightnessSpec={lightnessSpec}
        onMidpointSwap={handleMidpointSwap}
        onComplete={handleComplete}
      />
    </WaveTransitionContext.Provider>
  );
}

export function useWaveTransition(): WaveTransitionContextValue {
  const ctx = useContext(WaveTransitionContext);
  if (ctx) return ctx;
  return {
    config: buildDefaultStarBarConfig(),
    activeSlotHint: null,
    isTransitioning: false,
    triggerNavigation: () => {},
    setActiveSlotHint: () => {},
  };
}
