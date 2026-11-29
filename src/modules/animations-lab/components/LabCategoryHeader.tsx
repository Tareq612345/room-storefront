/**
 * @file src/modules/animations-lab/components/LabCategoryHeader.tsx
 * @purpose Shared 3-Icon Category Header with clear expandable option menus across ALL Animations Lab routes
 *   (/lab/, /lab/transition/, /lab/transitions/), keeping all existing routes, links, and relationships intact.
 */

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type LabIconCategory = "stars" | "transitions" | "universe-shapes";
export type StarFilterOption = "all" | "morphed" | "ra-exact" | "ornate-shapes";
export type UniverseShapeOption =
  | "all"
  | "abyss-rift"
  | "cosmic-vortex-rift"
  | "singularity-tunnel"
  | "horizon-slash"
  | "void-eclipse";
export type TransitionWaveOption =
  | "video-wave"
  | "video-wave-dense"
  | "video-wave-ultra"
  | "vertical-aurora"
  | "tactical-grid"
  | "scan-curtain"
  | "diagonal-dissolve";
export type TransitionPortalOption =
  | "tile-shimmer"
  | "star-portal"
  | "prism-cascade"
  | "horizon-curtain";

export const STAR_MENU_OPTIONS: ReadonlyArray<{
  id: StarFilterOption;
  label: string;
  sub: string;
}> = [
  { id: "all", label: "عرض كل تجارب النجوم (11)", sub: "الجديدة + كل القديمة" },
  { id: "morphed", label: "★ النجمة المتحولة الجديدة", sub: "المطبّقة على شريط الموقع" },
  { id: "ra-exact", label: "تجارب الجليتار على هيدر RA (5)", sub: "انفجارات ولمعة فضية" },
  { id: "ornate-shapes", label: "الأشكال الزخرفية القديمة (5)", sub: "الشارات والأقواس الفضية" },
];

export const WAVE_TRANSITION_MENU_OPTIONS: ReadonlyArray<{
  id: TransitionWaveOption;
  label: string;
  sub: string;
}> = [
  { id: "video-wave", label: "1. موجة الفيديو (كثافة أصلية)", sub: "خيوط رمادية + بيضاء" },
  { id: "video-wave-dense", label: "2. موجة خطوط كثيفة (Dense)", sub: "كثافة أعلى وأوضح" },
  { id: "video-wave-ultra", label: "3. موجة فائقة الكثافة (Ultra)", sub: "أقصى امتلاء بصري" },
  { id: "vertical-aurora", label: "4. أعمدة الشفق والنجوم + إطار", sub: "أعمدة ضوئية ناعمة" },
  { id: "tactical-grid", label: "5. شبكة المربعات التكتيكية", sub: "تلاشي شبكي تكتيكي" },
  { id: "scan-curtain", label: "6. ستارة المسح الأفقية", sub: "عبور أفقي ضوئي" },
  { id: "diagonal-dissolve", label: "7. الانتشار القطري", sub: "مربعات قطرية متدرجة" },
];

export const PORTAL_TRANSITION_MENU_OPTIONS: ReadonlyArray<{
  id: TransitionPortalOption;
  label: string;
  sub: string;
}> = [
  { id: "tile-shimmer", label: "8. مربعات الشيمر (/lab/transitions)", sub: "شبكة مربعات لامعة" },
  { id: "star-portal", label: "9. نجمة RA ملء الشاشة", sub: "بوابة نجمية متوسعة" },
  { id: "prism-cascade", label: "10. شلال مربعات زجاجية", sub: "تتابع زجاجي" },
  { id: "horizon-curtain", label: "11. ستارة خط الأفق", sub: "انقسام من الوسط" },
];

export const UNIVERSE_SHAPE_MENU_OPTIONS: ReadonlyArray<{
  id: UniverseShapeOption;
  label: string;
  sub: string;
}> = [
  { id: "all", label: "عرض كل الأشكال الجديدة (5)", sub: "شقوق كونية وبوابات عمق مجرّية" },
  { id: "abyss-rift", label: "1. الشق الفضائي الكوني (مثل الصورة)", sub: "تمزق أبيض/قزحي كاشف لفراغ بنفسجي عميق ونجوم" },
  { id: "cosmic-vortex-rift", label: "2. شق المجرة الحلزونية العميقة", sub: "فجوة فضائية تفتح على دوامة مجرية ساحبة للداخل" },
  { id: "singularity-tunnel", label: "3. نفق العمق اللانهائي (Portal Tunnel)", sub: "طبقات بُعدية متتابعة تسحب النظر إلى داخل العالم" },
  { id: "horizon-slash", label: "4. تمزّق الأفق والخيوط الصاعدة", sub: "شق أفقي مائل مع شظايا ضوئية وخيوط ضوء صاعدة" },
  { id: "void-eclipse", label: "5. كسوف الفراغ المجرّي", sub: "انكسار هلالي يكشف سديم بنفسجي داكن وبريقاً متناثراً" },
];

function FourPointStarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2 C12.4 9.1, 14.9 11.6, 22 12 C14.9 12.4, 12.4 14.9, 12 22 C11.6 14.9, 9.1 12.4, 2 12 C9.1 11.6, 11.6 9.1, 12 2 Z" />
    </svg>
  );
}

function WaveTransitionIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M5 19 V9 M9 19 V5 M13 19 V7 M17 19 V4 M20 19 V11" />
      <path d="M2 14 C6 10, 10 16, 14 11 C17 7, 20 11, 22 9" strokeOpacity="0.55" />
    </svg>
  );
}

function GalaxyPortalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-24 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(28 12 12)" strokeOpacity="0.55" />
      <circle cx="12" cy="12" r="2.7" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

interface LabCategoryHeaderProps {
  currentPage: "lab" | "transition" | "transitions";
  defaultCategory: LabIconCategory;
  activeStarFilter?: StarFilterOption;
  onSelectStarFilter?: (filter: StarFilterOption) => void;
  activeShapeFilter?: UniverseShapeOption;
  onSelectShapeFilter?: (shape: UniverseShapeOption) => void;
  activeWaveVariant?: TransitionWaveOption;
  onSelectWaveVariant?: (variant: TransitionWaveOption) => void;
  activePortalMode?: TransitionPortalOption;
  onSelectPortalMode?: (mode: TransitionPortalOption) => void;
  onSelectCategory?: (cat: LabIconCategory) => void;
}

export function LabCategoryHeader({
  currentPage,
  defaultCategory,
  activeStarFilter = "all",
  onSelectStarFilter,
  activeShapeFilter = "all",
  onSelectShapeFilter,
  activeWaveVariant,
  onSelectWaveVariant,
  activePortalMode,
  onSelectPortalMode,
  onSelectCategory,
}: LabCategoryHeaderProps) {
  const [openMenu, setOpenMenu] = useState<LabIconCategory>(defaultCategory);

  useEffect(() => {
    setOpenMenu(defaultCategory);
  }, [defaultCategory]);

  const effectiveOpen = openMenu;

  const handleIconClick = (cat: LabIconCategory) => {
    setOpenMenu(cat);
    if (cat !== "transitions" && onSelectCategory) {
      onSelectCategory(cat);
    }
  };

  return (
    <div dir="rtl" className="border-b border-white/12 bg-[#080711]/95 px-4 pt-4 pb-5">
      <div className="mx-auto max-w-7xl space-y-4">
        {/* Top Preserved Relationship Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-white/85">مختبر تجارب الفرونت (معزول عن المتجر):</span>
            <Link
              href="/lab/"
              className={`rounded-lg border px-2.5 py-1 transition ${
                currentPage === "lab"
                  ? "border-white/40 bg-white/10 font-bold text-white"
                  : "border-white/10 hover:border-white/30 hover:text-white"
              }`}
            >
              /lab/
            </Link>
            <Link
              href="/lab/transition/"
              className={`rounded-lg border px-2.5 py-1 transition ${
                currentPage === "transition"
                  ? "border-white/40 bg-white/10 font-bold text-white"
                  : "border-white/10 hover:border-white/30 hover:text-white"
              }`}
            >
              /lab/transition/
            </Link>
            <Link
              href="/lab/transitions/"
              className={`rounded-lg border px-2.5 py-1 transition ${
                currentPage === "transitions"
                  ? "border-white/40 bg-white/10 font-bold text-white"
                  : "border-white/10 hover:border-white/30 hover:text-white"
              }`}
            >
              /lab/transitions/
            </Link>
          </div>
          <span className="text-white/45">كل الروابط والعلاقات بالبيانات محفوظة كما هي</span>
        </div>

        {/* 3 Clear Visual Icons (Stars | Universe Transitions | Homepage Universe Shapes NEW) */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {/* ICON 1: STARS */}
          <button
            type="button"
            onClick={() => handleIconClick("stars")}
            className={`group flex items-center gap-3.5 rounded-2xl border p-3.5 text-right transition ${
              effectiveOpen === "stars"
                ? "border-violet-400/75 bg-violet-500/15 shadow-[0_0_25px_rgba(139,92,246,0.18)]"
                : "border-white/12 bg-white/[0.03] hover:border-white/30 hover:bg-white/[0.06]"
            }`}
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition ${
                effectiveOpen === "stars"
                  ? "border-violet-300/60 bg-violet-500/25 text-violet-200"
                  : "border-white/15 bg-black/50 text-white/75 group-hover:text-white"
              }`}
            >
              <FourPointStarIcon className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-white">1. النجوم (شريط الهيدر)</p>
                <span className="rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] font-bold text-white/80">
                  11 خيار
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-white/60">
                الشريط العلوي، الجليتار، البروزات الـ 4، والحركات الفضية
              </p>
            </div>
          </button>

          {/* ICON 2: UNIVERSE TRANSITIONS */}
          <button
            type="button"
            onClick={() => handleIconClick("transitions")}
            className={`group flex items-center gap-3.5 rounded-2xl border p-3.5 text-right transition ${
              effectiveOpen === "transitions"
                ? "border-cyan-400/75 bg-cyan-500/15 shadow-[0_0_25px_rgba(34,211,238,0.18)]"
                : "border-white/12 bg-white/[0.03] hover:border-white/30 hover:bg-white/[0.06]"
            }`}
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition ${
                effectiveOpen === "transitions"
                  ? "border-cyan-300/60 bg-cyan-500/25 text-cyan-200"
                  : "border-white/15 bg-black/50 text-white/75 group-hover:text-white"
              }`}
            >
              <WaveTransitionIcon className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-white">2. ترانزيشن اليونيفيرسز</p>
                <span className="rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] font-bold text-white/80">
                  11 انتقال
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-white/60">
                تبديل الصفحات بالموجة الصاعدة والشبكات والبوابة الكاملة
              </p>
            </div>
          </button>

          {/* ICON 3: NEW HOMEPAGE UNIVERSE SHAPES */}
          <button
            type="button"
            onClick={() => handleIconClick("universe-shapes")}
            className={`group flex items-center gap-3.5 rounded-2xl border p-3.5 text-right transition ${
              effectiveOpen === "universe-shapes"
                ? "border-pink-400/75 bg-pink-500/15 shadow-[0_0_25px_rgba(236,72,153,0.18)]"
                : "border-white/12 bg-white/[0.03] hover:border-white/30 hover:bg-white/[0.06]"
            }`}
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition ${
                effectiveOpen === "universe-shapes"
                  ? "border-pink-300/60 bg-pink-500/25 text-pink-200"
                  : "border-white/15 bg-black/50 text-white/75 group-hover:text-white"
              }`}
            >
              <GalaxyPortalIcon className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-white">3. شكل اليونيفيرس بالرئيسية</p>
                <span className="rounded-full border border-pink-400/50 bg-pink-500/20 px-2 py-0.5 text-[10px] font-bold text-pink-200">
                  جديد ✨ 5 أشكال
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-white/60">
                نجوم ومجرات موحدة بدون مربعات تتغيّر باللون وبحركة هادئة مستمرة
              </p>
            </div>
          </button>
        </div>

        {/* CLEAR OPTIONS MENU FOR SELECTED ICON */}
        <div className="rounded-2xl border border-white/12 bg-black/45 p-3.5">
          {effectiveOpen === "stars" ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-violet-200">★ قائمة خيارات النجوم:</span>
                <span className="text-[11px] text-white/50">اختر المجموعة أو أعرض الكل</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {STAR_MENU_OPTIONS.map((opt) => {
                  const isChosen =
                    currentPage === "lab" &&
                    defaultCategory === "stars" &&
                    activeStarFilter === opt.id;
                  const cls = `flex flex-col rounded-xl border px-3 py-2.5 text-right transition ${
                    isChosen
                      ? "border-violet-400 bg-violet-500/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/80 hover:border-white/30 hover:bg-white/[0.07]"
                  }`;
                  if (currentPage === "lab" && onSelectCategory && onSelectStarFilter) {
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onSelectCategory("stars");
                          onSelectStarFilter(opt.id);
                        }}
                        className={cls}
                      >
                        <span className="text-xs font-bold">{opt.label}</span>
                        <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={opt.id}
                      href={`/lab/?category=stars&filter=${opt.id}`}
                      className={cls}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}

          {effectiveOpen === "transitions" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-cyan-200">🌊 قائمة خيارات ترانزيشن اليونيفيرسز (كل الصفحات محفوظة):</span>
                <div className="flex gap-2 text-[11px]">
                  <Link href="/lab/transition/" className="text-cyan-300 underline hover:text-cyan-200">
                    صفحة الموجة (/lab/transition)
                  </Link>
                  <span className="text-white/30">|</span>
                  <Link href="/lab/transitions/" className="text-cyan-300 underline hover:text-cyan-200">
                    صفحة البوابة (/lab/transitions)
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {WAVE_TRANSITION_MENU_OPTIONS.map((opt) => {
                  const isChosen =
                    currentPage === "transition" && activeWaveVariant === opt.id;
                  const cls = `flex flex-col rounded-xl border px-3 py-2 text-right transition ${
                    isChosen
                      ? "border-cyan-400 bg-cyan-500/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/80 hover:border-white/30 hover:bg-white/[0.07]"
                  }`;
                  if (currentPage === "transition" && onSelectWaveVariant) {
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectWaveVariant(opt.id)}
                        className={cls}
                      >
                        <span className="text-xs font-bold">{opt.label}</span>
                        <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={opt.id}
                      href={`/lab/transition/?variant=${opt.id}`}
                      className={cls}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                    </Link>
                  );
                })}

                {PORTAL_TRANSITION_MENU_OPTIONS.map((opt) => {
                  const isChosen =
                    currentPage === "transitions" && activePortalMode === opt.id;
                  const cls = `flex flex-col rounded-xl border px-3 py-2 text-right transition ${
                    isChosen
                      ? "border-emerald-400 bg-emerald-500/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/80 hover:border-white/30 hover:bg-white/[0.07]"
                  }`;
                  if (currentPage === "transitions" && onSelectPortalMode) {
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectPortalMode(opt.id)}
                        className={cls}
                      >
                        <span className="text-xs font-bold">{opt.label}</span>
                        <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={opt.id}
                      href={`/lab/transitions/?mode=${opt.id}`}
                      className={cls}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}

          {effectiveOpen === "universe-shapes" ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-pink-200">
                  🌌 قائمة أشكال اليونيفيرس بالصفحة الرئيسية (نجمة كبيرة / شكل مجرّي بدون مربعات + حركة مستمرة):
                </span>
                <span className="text-[11px] text-white/50">تتشكل هويتها بمجرد تغيير اللون</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {UNIVERSE_SHAPE_MENU_OPTIONS.map((opt) => {
                  const isChosen =
                    currentPage === "lab" &&
                    defaultCategory === "universe-shapes" &&
                    activeShapeFilter === opt.id;
                  const cls = `flex flex-col rounded-xl border px-3 py-2.5 text-right transition ${
                    isChosen
                      ? "border-pink-400 bg-pink-500/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/80 hover:border-white/30 hover:bg-white/[0.07]"
                  }`;
                  if (currentPage === "lab" && onSelectCategory && onSelectShapeFilter) {
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onSelectCategory("universe-shapes");
                          onSelectShapeFilter(opt.id);
                        }}
                        className={cls}
                      >
                        <span className="text-xs font-bold">{opt.label}</span>
                        <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={opt.id}
                      href={`/lab/?category=universe-shapes&shape=${opt.id}`}
                      className={cls}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="mt-0.5 text-[10px] text-white/55">{opt.sub}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
