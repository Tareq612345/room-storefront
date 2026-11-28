/**
 * @file src/modules/star-bar/components/StarBarStudioClient.tsx
 * @purpose Dedicated Isolated Admin Studio (/admin/star-bar/) for customizing the Morphed 5-Star Horizon Bar,
 *   its per-star or unified colors & cosmic/silver details, the 3 speeds for both effects (Star Morph + Wave Page Transition),
 *   and wave performance/lightness tiers with live interactive preview & Supabase persistence.
 */

"use client";

import {
  fetchResolvedUniversesForStorefront,
  type OrganizedUniverse,
} from "@modules/universe-organizer";
import type { StarSlotKey } from "@modules/universes/components/raVectorData";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Database,
  ExternalLink,
  Gauge,
  Languages,
  Layers,
  Palette,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchResolvedStarBarSnapshot,
  getCachedStarBarConfig,
  saveIsolatedStarBarConfig,
} from "../client-api";
import {
  STAR_BAR_COLOR_PRESETS,
  STAR_EFFECT_SPEED_MAP,
  WAVE_LIGHTNESS_MAP,
  WAVE_TRANSITION_SPEED_MAP,
  buildDefaultStarBarConfig,
  normalizeHex,
  resolveSlotAccentHex,
} from "../helpers";
import type {
  EffectSpeedTier,
  StarBarConfig,
  WaveLightnessTier,
} from "../schema";
import { MorphingStarBarView, type StarHeaderNode } from "./MorphingStarBarSvg";
import { WaveTransitionCanvas } from "./WaveTransitionOverlay";

type Lang = "ar" | "en";

const SLOT_LABELS: Record<
  StarSlotKey,
  { ar: string; en: string; descAr: string; descEn: string }
> = {
  s1: {
    ar: "نجمة 1 (أقصى اليسار S1)",
    en: "Star 1 (Outer Left S1)",
    descAr: "تتصل بخطوط الشريط اليسرى وتلوّنها عند التفعيل",
    descEn: "Connects seamlessly to left speed-dashes",
  },
  s2: {
    ar: "نجمة 2 (اليسار الداخلي S2)",
    en: "Star 2 (Inner Left S2)",
    descAr: "النجمة اليسرى المتوسطة",
    descEn: "Inner-left universe star",
  },
  c: {
    ar: "نجمة الوسط (ROOM المركزية)",
    en: "Center Star (ROOM Hub)",
    descAr: "بوابة الصفحة الرئيسية مع R M",
    descEn: "Primary Home RM star",
  },
  s4: {
    ar: "نجمة 4 (اليمين الداخلي S4)",
    en: "Star 4 (Inner Right S4)",
    descAr: "النجمة اليمنى المتوسطة",
    descEn: "Inner-right universe star",
  },
  s5: {
    ar: "نجمة 5 (أقصى اليمين S5)",
    en: "Star 5 (Outer Right S5)",
    descAr: "تتصل بخطوط الشريط اليمنى وتلوّنها عند التفعيل",
    descEn: "Connects seamlessly to right speed-dashes",
  },
};

const DEMO_UNIVERSE_CARDS: Record<
  StarSlotKey,
  { title: string; badge: string; desc: string }
> = {
  s1: {
    title: "العالم 1 (S1)",
    badge: "Outer Left World",
    desc: "معاينة انتقال الموجة والدخول إلى العالم الأول مع اتصال الخطوط اليسرى.",
  },
  s2: {
    title: "العالم 2 (S2)",
    badge: "Inner Left World",
    desc: "معاينة التحول إلى النجمة اليسرى الداخلية مع تطعيمة اللون والحلقة الفضية.",
  },
  c: {
    title: "الصفحة الرئيسية (ROOM Hub)",
    badge: "Center Star",
    desc: "النجمة المركزية الأكبر بحروف R M والدائرة الفضية الخلفية.",
  },
  s4: {
    title: "العالم 4 (S4)",
    badge: "Inner Right World",
    desc: "معاينة النجمة اليمنى الداخلية مع البروزات الـ 4 والقلب الكوني الداكن.",
  },
  s5: {
    title: "العالم 5 (S5)",
    badge: "Outer Right World",
    desc: "معاينة اتصال النجمة اليمنى الخارجية بشرائح الخطوط اليمنى.",
  },
};

function ColorControlRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (nextHex: string) => void;
}) {
  const safeHex = normalizeHex(value, "#8b6eff");
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white">{label}</p>
        {hint ? <p className="mt-0.5 text-[10px] text-white/55">{hint}</p> : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="h-8 w-9 cursor-pointer rounded-lg border border-white/20 bg-transparent p-0.5"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-[82px] rounded-lg border border-white/15 bg-black/60 px-2 py-1 font-mono text-[11px] uppercase text-white focus:border-cyan-400/60 focus:outline-none"
        />
      </div>
    </div>
  );
}

export function StarBarStudioClient() {
  const [lang, setLang] = useState<Lang>("ar");
  const [storeId, setStoreId] = useState("store_room_egypt");
  const [config, setConfig] = useState<StarBarConfig>(() =>
    buildDefaultStarBarConfig()
  );
  const [universes, setUniverses] = useState<OrganizedUniverse[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Live Interactive Preview state
  const [previewSlot, setPreviewSlot] = useState<StarSlotKey>("c");
  const [displayedPageSlot, setDisplayedPageSlot] = useState<StarSlotKey>("c");
  const [playNonce, setPlayNonce] = useState(0);
  const [starSettled, setStarSettled] = useState(true);
  const [wavePreviewNonce, setWavePreviewNonce] = useState<number>(0);
  const [waveActive, setWaveActive] = useState(false);
  const [waveTargetSlot, setWaveTargetSlot] = useState<StarSlotKey>("c");

  useEffect(() => {
    const cached = getCachedStarBarConfig();
    if (cached) setConfig(cached);

    let active = true;
    (async () => {
      try {
        const [snap, univList] = await Promise.all([
          fetchResolvedStarBarSnapshot(),
          fetchResolvedUniversesForStorefront().catch(() => [] as OrganizedUniverse[]),
        ]);
        if (!active) return;
        setStoreId(snap.storeId);
        setConfig(snap.config);
        setUniverses(univList);
        setLoaded(true);
      } catch {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const starTiming = STAR_EFFECT_SPEED_MAP[config.starEffectSpeed];
  const waveTiming = WAVE_TRANSITION_SPEED_MAP[config.transitionSpeed];
  const lightnessSpec = WAVE_LIGHTNESS_MAP[config.transitionLightness];

  useEffect(() => {
    if (starSettled) return;
    const t = window.setTimeout(
      () => setStarSettled(true),
      starTiming.settleMs
    );
    return () => window.clearTimeout(t);
  }, [starSettled, playNonce, starTiming.settleMs]);

  const slotNodes = useMemo<Record<Exclude<StarSlotKey, "c">, StarHeaderNode | null>>(() => {
    const activeUniv = universes.filter((u) => u.isActive);
    const fallback: StarHeaderNode[] = [
      { id: "cars", slug: "cars", name: "Cars", iconPngUrl: null, accentColor: "#d92323" },
      { id: "gaming", slug: "gaming", name: "Gaming", iconPngUrl: null, accentColor: "#6366f1" },
      { id: "anime", slug: "anime", name: "Anime", iconPngUrl: null, accentColor: "#c94b99" },
    ];
    const source: StarHeaderNode[] =
      activeUniv.length > 0
        ? activeUniv.map((u) => ({
            id: u.id,
            slug: u.slug,
            name: u.name,
            iconPngUrl: u.iconPngUrl,
            accentColor: u.accentColor,
          }))
        : fallback;

    if (source.length >= 4) {
      return {
        s1: source[0] ?? null,
        s2: source[1] ?? null,
        s4: source[2] ?? null,
        s5: source[3] ?? null,
      };
    }
    if (source.length === 3) {
      return {
        s1: source[2] ?? null,
        s2: source[0] ?? null,
        s4: source[1] ?? null,
        s5: source[2] ?? null,
      };
    }
    return {
      s1: source[0] ?? null,
      s2: source[1] ?? source[0] ?? null,
      s4: source[1] ?? source[0] ?? null,
      s5: source[0] ?? null,
    };
  }, [universes]);

  const handlePreviewStarClick = useCallback(
    (slot: StarSlotKey, _accentHex: string, runWave = true) => {
      setPreviewSlot(slot);
      setPlayNonce((n) => n + 1);
      setStarSettled(false);
      if (runWave && config.transitionEnabled) {
        setWaveTargetSlot(slot);
        setWavePreviewNonce((n) => n + 1);
        setWaveActive(true);
      } else {
        setDisplayedPageSlot(slot);
      }
    },
    [config.transitionEnabled]
  );

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      await saveIsolatedStarBarConfig({ storeId, config });
      setSaveMessage(
        lang === "ar"
          ? "تم الحفظ ونشر التغييرات على شريط الموقع بالكامل!"
          : "Saved & published to live storefront!"
      );
      window.setTimeout(() => setSaveMessage(null), 3500);
    } catch {
      setSaveError(
        lang === "ar"
          ? "تم الحفظ محلياً (تعذر الاتصال بـ Supabase الآن)"
          : "Saved locally (Supabase sync unreachable)"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setConfig(buildDefaultStarBarConfig());
    setSaveMessage(null);
    setSaveError(null);
  };

  const handleSyncUniverseColors = () => {
    setConfig((prev) => ({
      ...prev,
      colorMode: "per-star",
      slotColors: {
        s1: normalizeHex(slotNodes.s1?.accentColor, prev.slotColors.s1),
        s2: normalizeHex(slotNodes.s2?.accentColor, prev.slotColors.s2),
        c: prev.slotColors.c,
        s4: normalizeHex(slotNodes.s4?.accentColor, prev.slotColors.s4),
        s5: normalizeHex(slotNodes.s5?.accentColor, prev.slotColors.s5),
      },
    }));
  };

  const waveTargetAccent = resolveSlotAccentHex(
    config,
    waveTargetSlot,
    waveTargetSlot !== "c" ? slotNodes[waveTargetSlot]?.accentColor : null
  );

  const displayedNodeName =
    displayedPageSlot === "c"
      ? DEMO_UNIVERSE_CARDS.c.title
      : slotNodes[displayedPageSlot]?.name ?? DEMO_UNIVERSE_CARDS[displayedPageSlot].title;

  const displayedAccent = resolveSlotAccentHex(
    config,
    displayedPageSlot,
    displayedPageSlot !== "c" ? slotNodes[displayedPageSlot]?.accentColor : null
  );

  const isAr = lang === "ar";

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-screen bg-[#040308] text-white">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080612]/95 px-4 py-3.5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white/85 hover:bg-white/10"
            >
              {isAr ? (
                <ArrowRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowLeft className="h-3.5 w-3.5" />
              )}
              <span>{isAr ? "لوحة الإدارة" : "Admin"}</span>
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-300" />
                <h1 className="font-serif text-sm font-bold text-white sm:text-base">
                  {isAr
                    ? "استوديو تخصيص شريط النجوم والترانزيشن"
                    : "Star Bar & Wave Transition Studio"}
                </h1>
                <span className="hidden rounded-full border border-violet-400/35 bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold text-violet-200 sm:inline">
                  {isAr ? "معزول + تزامن مباشر" : "Isolated + Live Sync"}
                </span>
              </div>
              <p className="text-[11px] text-white/55">
                {isAr
                  ? "تحكم كامل في ألوان البار والنجوم الـ 5 وخطوط الأفق + 3 سرعات لتأثير النجوم و 3 سرعات لانتقال الموجة"
                  : "Customize 5-star morphed bar colors, side horizon dashes, 3 star speeds & 3 lightweight wave speeds"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((l) => (l === "ar" ? "en" : "ar"))}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white/80 hover:bg-white/10"
            >
              <Languages className="h-3.5 w-3.5 text-cyan-300" />
              <span>{isAr ? "EN" : "عربي"}</span>
            </button>

            <Link
              href="/admin/home/"
              className="hidden h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white/80 hover:bg-white/10 sm:inline-flex"
            >
              <Layers className="h-3.5 w-3.5 text-cyan-300" />
              <span>{isAr ? "منسّق الرئيسية" : "Home Composer"}</span>
            </Link>

            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white/85 hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{isAr ? "معاينة الموقع" : "Storefront"}</span>
            </Link>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white/80 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isAr ? "الافتراضي" : "Reset"}
              </span>
            </button>

            <button
              type="button"
              disabled={saving || !loaded}
              onClick={handleSave}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-black transition hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <span>{isAr ? "جاري الحفظ..." : "Saving..."}</span>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>{isAr ? "حفظ وتطبيق" : "Save Live"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {saveMessage ? (
          <div className="mx-auto mt-2.5 flex max-w-7xl items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200">
            <Check className="h-4 w-4 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        ) : null}
        {saveError ? (
          <div className="mx-auto mt-2.5 flex max-w-7xl items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200">
            <Database className="h-4 w-4 shrink-0" />
            <span>{saveError}</span>
          </div>
        ) : null}
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 pb-20">
        {/* LIVE INTERACTIVE PREVIEW STAGE */}
        <section className="overflow-hidden rounded-3xl border border-white/15 bg-[#05030b] shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-bold text-violet-200">
                {isAr ? "معاينة حية مطابقة للمتجر" : "Live Storefront Preview"}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  starSettled
                    ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-400/40 bg-amber-500/15 text-amber-200"
                }`}
              >
                {starSettled
                  ? isAr
                    ? "النجمة ثابتة (0% حركة بعد الاستقرار)"
                    : "Settled (0% idle motion)"
                  : isAr
                    ? "جاري تنفيذ تحول النجمة..."
                    : "Morphing star..."}
              </span>
              <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[11px] text-white/75">
                {isAr
                  ? `النجوم: ${starTiming.labelAr} · الموجة: ${waveTiming.labelAr} · الخفة: ${lightnessSpec.labelAr}`
                  : `Star: ${starTiming.labelEn} · Wave: ${waveTiming.labelEn} · Load: ${lightnessSpec.labelEn}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handlePreviewStarClick(
                    previewSlot,
                    resolveSlotAccentHex(config, previewSlot),
                    false
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/10"
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                <span>{isAr ? "تجربة النجمة فقط" : "Test Star Effect"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextSlot: StarSlotKey =
                    previewSlot === "c"
                      ? "s2"
                      : previewSlot === "s2"
                        ? "s4"
                        : previewSlot === "s4"
                          ? "s1"
                          : previewSlot === "s1"
                            ? "s5"
                            : "c";
                  handlePreviewStarClick(
                    nextSlot,
                    resolveSlotAccentHex(config, nextSlot),
                    true
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3.5 py-1.5 text-xs font-bold text-black hover:bg-white"
              >
                <Play className="h-3.5 w-3.5" />
                <span>
                  {isAr
                    ? "تجربة النجمة + انتقال الموجة الكامل"
                    : "Test Full Wave Transition"}
                </span>
              </button>
            </div>
          </div>

          {/* Exact Storefront Horizon Star Bar Preview */}
          <div className="relative overflow-hidden py-5">
            <MorphingStarBarView
              config={config}
              slotNodes={slotNodes}
              activeSlot={previewSlot}
              playNonce={playNonce}
              onTriggerSlot={(slot, accentHex) =>
                handlePreviewStarClick(slot, accentHex, true)
              }
            />
          </div>

          {/* Mini Simulated Destination Card underneath to witness real Wave Swapping */}
          <div className="border-t border-white/10 bg-black/35 px-5 py-4">
            <div
              className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-2xl border px-5 py-4 transition-colors duration-300"
              style={{
                borderColor: `${displayedAccent}55`,
                background: `radial-gradient(circle at top right, ${displayedAccent}22, rgba(10,8,20,0.92))`,
              }}
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  {DEMO_UNIVERSE_CARDS[displayedPageSlot].badge}
                </p>
                <p className="mt-0.5 text-base font-bold text-white">
                  {displayedNodeName}
                </p>
                <p className="mt-1 text-xs text-white/65">
                  {DEMO_UNIVERSE_CARDS[displayedPageSlot].desc}
                </p>
              </div>
              <span
                className="rounded-full border px-3 py-1 font-mono text-[11px] font-bold"
                style={{
                  borderColor: `${displayedAccent}70`,
                  color: displayedAccent,
                  backgroundColor: `${displayedAccent}18`,
                }}
              >
                {displayedAccent}
              </span>
            </div>
          </div>
        </section>

        {/* CONTROLS GRID */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* PANEL 1: 3 SPEEDS FOR BOTH EFFECTS + LIGHTNESS */}
          <section className="space-y-5 rounded-3xl border border-white/12 bg-[#0a0814] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
              <Gauge className="h-5 w-5 text-cyan-300" />
              <div>
                <h2 className="font-serif text-base font-bold text-white">
                  {isAr
                    ? "سرعات التأثيرين + خفة الترانزيشن"
                    : "3 Speeds for Both Effects & Lightness"}
                </h2>
                <p className="text-xs text-white/55">
                  {isAr
                    ? "اختر سرعة تحول النجوم الـ 5 وسرعة انتقال الصفحة بالموجة بشكل مستقل"
                    : "Control Star Morph speed and Wave Page Transition speed independently"}
                </p>
              </div>
            </div>

            {/* Effect 1: Star Bar Effect Speed (3 speeds) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white">
                  {isAr
                    ? "1) سرعة تأثير تحول النجمة والحلقة (3 سرعات)"
                    : "1) Star Morph & Silver Ring Effect Speed (3 Tiers)"}
                </label>
                <span className="font-mono text-[11px] text-violet-300">
                  {starTiming.morphMs}ms
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["slow", "normal", "fast"] as const).map((tier: EffectSpeedTier) => {
                  const spec = STAR_EFFECT_SPEED_MAP[tier];
                  const active = config.starEffectSpeed === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        setConfig((p) => ({ ...p, starEffectSpeed: tier }));
                        setPlayNonce((n) => n + 1);
                        setStarSettled(false);
                      }}
                      className={`rounded-2xl border px-3 py-3 text-start transition ${
                        active
                          ? "border-violet-400 bg-violet-500/20 text-white shadow-[0_0_20px_rgba(139,92,246,0.2)]"
                          : "border-white/10 bg-black/40 text-white/70 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {isAr ? spec.labelAr : spec.labelEn}
                      </p>
                      <p className="mt-1 text-[10px] text-white/55">
                        {isAr ? spec.hintAr : spec.hintEn}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Effect 2: Page Wave Transition Toggle + Speed (3 speeds) */}
            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-white">
                    {isAr
                      ? "2) انتقال الصفحة بالموجة (3 سرعات)"
                      : "2) Full-Screen Wave Page Transition (3 Tiers)"}
                  </p>
                  <p className="text-[11px] text-white/55">
                    {isAr
                      ? "يشتغل عند التنقل بين الرئيسية والعوالم الـ 5 عبر الشريط"
                      : "Plays automatically when switching worlds via the Star Bar"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({
                      ...p,
                      transitionEnabled: !p.transitionEnabled,
                    }))
                  }
                  className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                    config.transitionEnabled
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                      : "border-white/20 bg-white/5 text-white/60"
                  }`}
                >
                  {config.transitionEnabled
                    ? isAr
                      ? "مفعّل ✓"
                      : "Enabled ✓"
                    : isAr
                      ? "متوقف"
                      : "Disabled"}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(["slow", "normal", "fast"] as const).map((tier: EffectSpeedTier) => {
                  const spec = WAVE_TRANSITION_SPEED_MAP[tier];
                  const active = config.transitionSpeed === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({ ...p, transitionSpeed: tier }))
                      }
                      className={`rounded-2xl border px-3 py-3 text-start transition ${
                        active
                          ? "border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                          : "border-white/10 bg-black/45 text-white/70 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {isAr ? spec.labelAr : spec.labelEn}
                      </p>
                      <p className="mt-1 text-[10px] text-white/55">
                        {isAr ? spec.hintAr : spec.hintEn}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Performance & Lightness on Live Site */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-emerald-300" />
                <label className="text-xs font-bold text-white">
                  {isAr
                    ? "خفة الترانزيشن وأداء الموقع (FPS Optimization)"
                    : "Transition Lightness & Performance"}
                </label>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(["feather", "balanced", "rich"] as const).map(
                  (tier: WaveLightnessTier) => {
                    const spec = WAVE_LIGHTNESS_MAP[tier];
                    const active = config.transitionLightness === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({ ...p, transitionLightness: tier }))
                        }
                        className={`rounded-2xl border px-3 py-2.5 text-start transition ${
                          active
                            ? "border-emerald-400 bg-emerald-500/15 text-white"
                            : "border-white/10 bg-black/40 text-white/70 hover:border-white/25"
                        }`}
                      >
                        <p className="text-xs font-bold">
                          {isAr ? spec.labelAr : spec.labelEn}
                        </p>
                        <p className="mt-1 text-[10px] leading-snug text-white/55">
                          {isAr ? spec.hintAr : spec.hintEn}
                        </p>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({ ...p, transitionPalette: "universe-tint" }))
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    config.transitionPalette === "universe-tint"
                      ? "border-white bg-white/15 text-white"
                      : "border-white/10 bg-black/40 text-white/65"
                  }`}
                >
                  {isAr
                    ? "موجة رمادية + تطعيمة لون النجمة"
                    : "Silver Wave + Star Color Tint"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({ ...p, transitionPalette: "silver-mist" }))
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    config.transitionPalette === "silver-mist"
                      ? "border-white bg-white/15 text-white"
                      : "border-white/10 bg-black/40 text-white/65"
                  }`}
                >
                  {isAr
                    ? "موجة رمادية وبيضاء ناصعة فقط"
                    : "Pure Silver & White Mist Only"}
                </button>
              </div>
            </div>
          </section>

          {/* PANEL 2: STAR BAR COLORS & TEXTURE TUNING */}
          <section className="space-y-5 rounded-3xl border border-white/12 bg-[#0a0814] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <Palette className="h-5 w-5 text-pink-300" />
                <div>
                  <h2 className="font-serif text-base font-bold text-white">
                    {isAr
                      ? "تخصيص ألوان البار والنجوم الـ 5"
                      : "Star Bar & 5-Star Colors"}
                  </h2>
                  <p className="text-xs text-white/55">
                    {isAr
                      ? "ألوان كل نجمة، لمعة الحدود الفضية، القلب الكوني، والخطوط الجانبية"
                      : "Per-star or unified palette, silver bevel blend, cosmic void & side dashes"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSyncUniverseColors}
                className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/35 bg-pink-500/15 px-3 py-1 text-[11px] font-bold text-pink-200 hover:bg-pink-500/25"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>
                  {isAr ? "سحب ألوان العوالم" : "Sync Universe Colors"}
                </span>
              </button>
            </div>

            {/* Color Presets */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-white/75">
                {isAr ? "باليتات ألوان جاهزة" : "Quick Color Palettes"}
              </p>
              <div className="flex flex-wrap gap-2">
                {STAR_BAR_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setConfig((p) => ({
                        ...p,
                        unifiedAccentHex: preset.unifiedHex,
                        slotColors: { ...preset.slotColors },
                      }));
                      setPlayNonce((n) => n + 1);
                      setStarSettled(false);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-[11px] font-semibold text-white/85 hover:border-white/40 hover:bg-white/10"
                  >
                    <span className="flex -space-x-1">
                      <span
                        className="h-3 w-3 rounded-full border border-black"
                        style={{ backgroundColor: preset.slotColors.s1 }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black"
                        style={{ backgroundColor: preset.slotColors.c }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black"
                        style={{ backgroundColor: preset.slotColors.s5 }}
                      />
                    </span>
                    <span>{isAr ? preset.labelAr : preset.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Per-Star vs Unified Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfig((p) => ({ ...p, colorMode: "per-star" }))}
                className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                  config.colorMode === "per-star"
                    ? "border-violet-400 bg-violet-500/20 text-white"
                    : "border-white/10 bg-black/40 text-white/65"
                }`}
              >
                {isAr
                  ? "لون مستقل لكل نجمة (الـ 5 نجوم)"
                  : "Custom Color per Star (5 Slots)"}
              </button>
              <button
                type="button"
                onClick={() => setConfig((p) => ({ ...p, colorMode: "unified" }))}
                className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                  config.colorMode === "unified"
                    ? "border-violet-400 bg-violet-500/20 text-white"
                    : "border-white/10 bg-black/40 text-white/65"
                }`}
              >
                {isAr ? "لون واحد موحّد للبار كله" : "Single Unified Color"}
              </button>
            </div>

            {/* Slot Color Pickers */}
            {config.colorMode === "unified" ? (
              <ColorControlRow
                label={
                  isAr ? "اللون الموحّد لكل نجوم الشريط" : "Unified Accent Color"
                }
                hint={
                  isAr
                    ? "يُطبّق على أي نجمة يتم الضغط عليها + الموجة"
                    : "Applied uniformly to all 5 stars & dashes"
                }
                value={config.unifiedAccentHex}
                onChange={(hex) =>
                  setConfig((p) => ({ ...p, unifiedAccentHex: hex }))
                }
              />
            ) : (
              <div className="space-y-2">
                {(["s1", "s2", "c", "s4", "s5"] as const).map((slotKey) => {
                  const meta = SLOT_LABELS[slotKey];
                  const linkedName =
                    slotKey !== "c" && slotNodes[slotKey]
                      ? ` (${slotNodes[slotKey]!.name})`
                      : "";
                  return (
                    <ColorControlRow
                      key={slotKey}
                      label={`${isAr ? meta.ar : meta.en}${linkedName}`}
                      hint={isAr ? meta.descAr : meta.descEn}
                      value={config.slotColors[slotKey]}
                      onChange={(hex) =>
                        setConfig((p) => ({
                          ...p,
                          slotColors: { ...p.slotColors, [slotKey]: hex },
                        }))
                      }
                    />
                  );
                })}
              </div>
            )}

            {/* Fine Material & Track Tinting Sliders */}
            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/35 p-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    {isAr
                      ? "امتزاج الفضي/الأبيض على الحدود والبروزات"
                      : "Silver Rim Gloss Blend"}
                  </span>
                  <span className="font-mono text-white/70">
                    {Math.round(config.edgeWhiteBlend * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={0.85}
                  step={0.01}
                  value={config.edgeWhiteBlend}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      edgeWhiteBlend: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-violet-400"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    {isAr
                      ? "تطعيمة اللون الخفيفة جوا القلب الداكن"
                      : "Inner Cosmic Edge Tint Opacity"}
                  </span>
                  <span className="font-mono text-white/70">
                    {Math.round(config.innerGlowOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.75}
                  step={0.01}
                  value={config.innerGlowOpacity}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      innerGlowOpacity: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-pink-400"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    {isAr
                      ? "توهج اللون الخفيف على الدائرة الفضية الخلفية"
                      : "Silver Astrolabe Ring Aura"}
                  </span>
                  <span className="font-mono text-white/70">
                    {Math.round(config.ringColorTintOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.8}
                  step={0.01}
                  value={config.ringColorTintOpacity}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      ringColorTintOpacity: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <ColorControlRow
                  label={isAr ? "قلب السماء (المركز)" : "Cosmic Core Hex"}
                  value={config.innerVoidTopHex}
                  onChange={(hex) =>
                    setConfig((p) => ({ ...p, innerVoidTopHex: hex }))
                  }
                />
                <ColorControlRow
                  label={isAr ? "خطوط الشريط الأساسية" : "Base Horizon Lines"}
                  value={config.baseLinesHex}
                  onChange={(hex) =>
                    setConfig((p) => ({ ...p, baseLinesHex: hex }))
                  }
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({
                      ...p,
                      trackDashTintEnabled: !p.trackDashTintEnabled,
                    }))
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    config.trackDashTintEnabled
                      ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                      : "border-white/15 bg-black/45 text-white/60"
                  }`}
                >
                  {config.trackDashTintEnabled
                    ? isAr
                      ? "تلوين خطوط الشريط الجانبية مع S1/S5: مفعّل ✓"
                      : "Connected Side Dash Tinting: ON ✓"
                    : isAr
                      ? "تلوين خطوط الشريط الجانبية: متوقف"
                      : "Connected Side Dash Tinting: OFF"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({
                      ...p,
                      glitterDensity:
                        p.glitterDensity === "rich" ? "medium" : "rich",
                    }))
                  }
                  className="rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs font-semibold text-white/85 hover:border-white/35"
                >
                  {config.glitterDensity === "rich"
                    ? isAr
                      ? "نجوم داخلية: غنية (18 نجمة)"
                      : "Inner Stars: Rich (18)"
                    : isAr
                      ? "نجوم داخلية: متوازنة (10 نجوم)"
                      : "Inner Stars: Medium (10)"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Live Preview Wave Overlay triggered right on this Admin Studio page */}
      <WaveTransitionCanvas
        key={wavePreviewNonce}
        active={waveActive}
        durationMs={waveTiming.durationMs}
        swapAtT={waveTiming.swapAtT}
        accentHex={waveTargetAccent}
        paletteMode={config.transitionPalette}
        lightnessSpec={lightnessSpec}
        zIndexClass="z-[9999]"
        onMidpointSwap={() => setDisplayedPageSlot(waveTargetSlot)}
        onComplete={() => setWaveActive(false)}
      />
    </div>
  );
}
