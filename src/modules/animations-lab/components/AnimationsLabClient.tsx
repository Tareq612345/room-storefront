/**
 * @file src/modules/animations-lab/components/AnimationsLabClient.tsx
 * @purpose Isolated Interactive UI & One-Shot Animation Playground (/lab/):
 *   5 Genshin-inspired / ROOM-styled shape + click-transition proposals that play once on click and settle completely still.
 */

"use client";

import { useCallback, useEffect, useState } from "react";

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
      "أيقونة بنمط شارة الأوامر/السيارات — اضغط عليها لتجربة انتقال الاختيار وتأكد من ثبات الشكل التام فور انتهاء الحركة.",
    completed: false,
  },
  {
    id: "n2",
    label: "Gaming Arena",
    subtitle: "Stage II · Tactical Setup",
    description:
      "أيقونة متوسطة بهوية الألعاب — حركة واحدة حادة وسريعة عند الضغط ثم سكون كامل وتثبيت للهالة بدون أي دوران مستمر.",
    completed: true,
  },
  {
    id: "n3",
    label: "Anime Vault",
    subtitle: "Stage III · Celestial Archive",
    description:
      "أيقونة المخطوطة/الأرشيف — مشابهة لخانة المرحلة المختارة في الصورة المرفوعة مع توهج ثابت مستقر بعد انتهاء الأنيميشن.",
    completed: true,
  },
];

const ACCENTS = [
  { id: "violet", label: "Genshin Violet", hex: "#9b7cff", soft: "rgba(155,124,255,0.28)" },
  { id: "white", label: "ROOM Pure White", hex: "#ffffff", soft: "rgba(255,255,255,0.26)" },
  { id: "cyan", label: "Cryo Cyan", hex: "#5ce1e6", soft: "rgba(92,225,230,0.28)" },
  { id: "gold", label: "Primogem Gold", hex: "#f4c56a", soft: "rgba(244,197,106,0.28)" },
] as const;

function SampleNodeGlyph({ id }: { id: string }) {
  if (id === "n1") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 4h10v16l-5-3-5 3V4Z" />
        <path d="M12 8v4M12 14.5h.01" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "n2") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 17c1.5-5.5 5-9.5 11-11l-2.5 4.5 4.5-1.5c-1.5 3.5-4.5 6.5-8 8.5L5 17Z" />
        <circle cx="13.5" cy="10.5" r="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 5h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
      <path d="M8 9h6M8 12h4" strokeLinecap="round" />
      <circle cx="15.5" cy="15.5" r="2" />
    </svg>
  );
}

function CompletedTick({ accentHex }: { accentHex: string }) {
  return (
    <span
      className="pointer-events-none absolute -bottom-1 -right-1 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-black/80 bg-[#17212b] text-[10px] font-bold shadow"
      style={{ color: accentHex }}
      aria-hidden="true"
    >
      ✓
    </span>
  );
}

/* Shared concave 4-point star SVG helper */
function StarDiamondShape({
  stroke,
  fill = "none",
  strokeWidth = 1.5,
  className = "",
  strokeDasharray,
  strokeDashoffset,
}: {
  stroke: string;
  fill?: string;
  strokeWidth?: number;
  className?: string;
  strokeDasharray?: string;
  strokeDashoffset?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`pointer-events-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M50 3 C52 38, 62 48, 97 50 C62 52, 52 62, 50 97 C48 62, 38 52, 3 50 C38 48, 48 38, 50 3 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
        strokeDashoffset={strokeDashoffset}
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
        <div className="flex min-h-[150px] items-center justify-center rounded-2xl border border-white/10 bg-[#05040a] px-4 py-7">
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
  const [accentIdx, setAccentIdx] = useState(0);
  const accent = ACCENTS[accentIdx] ?? ACCENTS[0];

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
            transform: scale(1.62);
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
            opacity: 0.75;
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
            transform: scale(1.18);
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
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div dir="rtl" className="text-right">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-[11px] font-semibold text-white/80">
              معمل تجارب منفصل تماماً عن المتجر · /lab
            </span>
            <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              مختبر الأشكال والأنيميشنز (5 اقتراحات بانتهاء ثابت بدون حركة مستمرة)
            </h1>
            <p className="mt-1 text-xs text-white/60">
              اضغط على أي خانة في كل اقتراح لمشاهدة أنيميشن الكليك لمرة واحدة فقط ثم الثبات التام بعد انتهائه.
            </p>
          </div>

          {/* Accent Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map((item, i) => {
              const chosen = i === accentIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAccentIdx(i)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    chosen
                      ? "border-white/50 bg-white/15 text-white"
                      : "border-white/12 bg-white/5 text-white/65 hover:border-white/25"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/30"
                    style={{ backgroundColor: item.hex }}
                  />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {/* PROPOSAL 1: Genshin Radial Starburst (One-Shot + Static Halo) */}
        <ProposalCard
          index={1}
          title="اقتراح 1: انفجار النجمة الماسية (Genshin Starburst Nova)"
          badge="أقرب للصورة المرفوعة"
          motionSummary="عند الضغط: موجة ضوئية نجمية تتسع وتتلاشى مرة واحدة (520ms) مع دوران النجمة الخارجية 45° لتثبت في مكانها بهالة ساطعة ثابتة بلا أي دوران أو نبض بعد الانتهاء."
          accentHex={accent.hex}
          accentSoft={accent.soft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="flex items-center gap-5 sm:gap-8">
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
                    {/* One-shot shockwave ring */}
                    {active ? (
                      <span
                        key={`wave-${playNonce}`}
                        style={{ animation: "labShockwaveOnce 520ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-0"
                      >
                        <StarDiamondShape stroke={accent.hex} strokeWidth={1.8} className="h-full w-full" />
                      </span>
                    ) : null}

                    {/* Static settled halo */}
                    {active ? (
                      <span
                        key={`halo-${playNonce}`}
                        style={{
                          animation: "labStarRotateSnap 460ms cubic-bezier(0.22,1,0.36,1) forwards",
                          filter: `drop-shadow(0 0 14px ${accent.hex})`,
                        }}
                        className="pointer-events-none absolute inset-0"
                      >
                        <StarDiamondShape stroke={accent.hex} fill={accent.soft} strokeWidth={1.6} className="h-full w-full" />
                      </span>
                    ) : null}

                    {/* Inner Diamond Star Body */}
                    <span
                      key={active ? `body-${playNonce}` : "idle"}
                      style={
                        active
                          ? { animation: "labPopOnce 380ms cubic-bezier(0.22,1,0.36,1) forwards" }
                          : undefined
                      }
                      className={`relative z-10 flex h-16 w-16 items-center justify-center transition-opacity duration-200 ${
                        active ? "text-white opacity-100" : "text-white/65 opacity-75 group-hover:opacity-100"
                      }`}
                    >
                      <StarDiamondShape
                        stroke={active ? "#ffffff" : "rgba(255,255,255,0.4)"}
                        fill={active ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.04)"}
                        strokeWidth={active ? 1.8 : 1.2}
                        className="absolute inset-0 h-full w-full"
                      />
                      <span className="relative z-10">
                        <SampleNodeGlyph id={node.id} />
                      </span>
                      {node.completed ? <CompletedTick accentHex={accent.hex} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 2: Astral Seal Perimeter Lock */}
        <ProposalCard
          index={2}
          title="اقتراح 2: قفل الختم السداسي المضيء (Astral Seal Lock)"
          badge="دقة هندسية / رسم محيط"
          motionSummary="عند الضغط: يُرسم خط النجمة مرة واحدة حول الإطار (480ms) وتنطبق 4 زوايا تثبيت من الخارج للداخل، ثم تثبت الخانة بإضاءة صافية هادئة بدون حركة."
          accentHex={accent.hex}
          accentSoft={accent.soft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="flex items-center gap-5 sm:gap-8">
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
                    {/* Animated stroke perimeter trace */}
                    {active ? (
                      <span
                        key={`trace-${playNonce}`}
                        className="pointer-events-none absolute inset-0"
                        style={{ filter: `drop-shadow(0 0 10px ${accent.hex})` }}
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                          <path
                            d="M50 3 C52 38, 62 48, 97 50 C62 52, 52 62, 50 97 C48 62, 38 52, 3 50 C38 48, 48 38, 50 3 Z"
                            stroke={accent.hex}
                            strokeWidth="2.2"
                            strokeDasharray="260"
                            style={{ animation: "labTracePerimeterOnce 480ms ease-out forwards" }}
                          />
                        </svg>
                      </span>
                    ) : null}

                    {/* 4 Corner Lock Ticks that snap inward once */}
                    {active ? (
                      <span
                        key={`lock-${playNonce}`}
                        style={{ animation: "labBracketLockOnce 360ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-1"
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                          <path
                            d="M22 30 L22 22 L30 22 M70 22 L78 22 L78 30 M78 70 L78 78 L70 78 M30 78 L22 78 L22 70"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeLinecap="square"
                          />
                        </svg>
                      </span>
                    ) : null}

                    <span
                      className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border transition-all duration-200 ${
                        active
                          ? "border-white/60 bg-white/10 text-white"
                          : "border-white/15 bg-white/[0.03] text-white/60 group-hover:border-white/30 group-hover:text-white"
                      }`}
                    >
                      <SampleNodeGlyph id={node.id} />
                      {node.completed ? <CompletedTick accentHex={accent.hex} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 3: Crystalline Glass Diamond + One-Shot Light Sweep */}
        <ProposalCard
          index={3}
          title="اقتراح 3: الجوهرة الزجاجية وبريق المسح الواحد (Crystalline Prism)"
          badge="فخامة زجاجية + لمعان عابر"
          motionSummary="عند الضغط: وميض ضوئي يمر مرة واحدة عبر الماسة الزجاجية مع بروز 4 نجوم صغيرة في الزوايا وتتوقف تماماً في مكانها مع إطار متوهج ثابت."
          accentHex={accent.hex}
          accentSoft={accent.soft}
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
                    className="group relative flex h-20 w-20 items-center justify-center focus:outline-none"
                  >
                    {/* 4 Corner satellite stars popping once and holding still */}
                    {active ? (
                      <span
                        key={`corners-${playNonce}`}
                        style={{ animation: "labCornerBurstOnce 420ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute -inset-2"
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" fill={accent.hex}>
                          <circle cx="14" cy="14" r="2.2" />
                          <circle cx="86" cy="14" r="2.2" />
                          <circle cx="14" cy="86" r="2.2" />
                          <circle cx="86" cy="86" r="2.2" />
                        </svg>
                      </span>
                    ) : null}

                    {/* Rotated glass diamond plate */}
                    <span
                      key={active ? `plate-${playNonce}` : "idle"}
                      style={{
                        animation: active ? "labPopOnce 380ms ease-out forwards" : undefined,
                        boxShadow: active ? `0 0 24px ${accent.soft}` : undefined,
                        borderColor: active ? accent.hex : "rgba(255,255,255,0.2)",
                        backgroundColor: active ? accent.soft : "rgba(255,255,255,0.03)",
                      }}
                      className="relative flex h-14 w-14 rotate-45 items-center justify-center overflow-hidden rounded-xl border transition-colors duration-200"
                    >
                      {/* One-shot diagonal sheen sweep */}
                      {active ? (
                        <span
                          key={`sheen-${playNonce}`}
                          style={{ animation: "labPrismSweepOnce 520ms ease-out forwards" }}
                          className="pointer-events-none absolute inset-y-0 w-7 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                        />
                      ) : null}
                      <span className="-rotate-45 text-white">
                        <SampleNodeGlyph id={node.id} />
                      </span>
                    </span>
                    {node.completed ? <CompletedTick accentHex={accent.hex} /> : null}
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 4: RA.ai Constellation Track + Needle Flare */}
        <ProposalCard
          index={4}
          title="اقتراح 4: ربط مباشر مع ستايل نجمة RA.ai (Constellation Bridge)"
          badge="متناغم مع الهيدر الجديد"
          motionSummary="عند الضغط: النجمة الوسطى الداخلية تتمدد إبرها العمودية لمرة واحدة (450ms) وتتوهج بنجمة متمركزة مزدوجة على نفس خط الأفق، ثم تستقر بدون حركة."
          accentHex={accent.hex}
          accentSoft={accent.soft}
        >
          {({ selectedId, playNonce, onSelect }) => (
            <div className="relative flex w-full max-w-md items-center justify-between px-4">
              {/* Static crisp horizon line behind stars */}
              <div className="pointer-events-none absolute left-4 right-4 top-1/2 h-[1px] -translate-y-1/2 bg-white/30" />

              {LAB_NODES.map((node) => {
                const active = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelect(node.id)}
                    aria-label={node.label}
                    className="group relative z-10 flex h-24 w-24 items-center justify-center focus:outline-none"
                  >
                    {/* Vertical stiletto flare once on activation */}
                    {active ? (
                      <span
                        key={`needle-${playNonce}`}
                        style={{ animation: "labNeedleFlareOnce 440ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-gradient-to-b from-transparent via-white to-transparent"
                      />
                    ) : null}

                    {/* Concentric double star frame */}
                    <span
                      key={active ? `star-${playNonce}` : "idle"}
                      style={
                        active
                          ? {
                              animation: "labPopOnce 380ms cubic-bezier(0.22,1,0.36,1) forwards",
                              filter: `drop-shadow(0 0 12px ${accent.hex})`,
                            }
                          : undefined
                      }
                      className="relative flex h-20 w-20 items-center justify-center"
                    >
                      <StarDiamondShape
                        stroke={active ? "#ffffff" : "rgba(255,255,255,0.45)"}
                        fill={active ? "#090812" : "#05040a"}
                        strokeWidth={active ? 1.8 : 1.1}
                        className="absolute inset-0 h-full w-full"
                      />
                      {active ? (
                        <StarDiamondShape
                          stroke={accent.hex}
                          strokeWidth={1.1}
                          className="absolute inset-2.5 h-[calc(100%-20px)] w-[calc(100%-20px)]"
                        />
                      ) : null}
                      <span className={`relative z-10 ${active ? "text-white" : "text-white/60 group-hover:text-white"}`}>
                        <SampleNodeGlyph id={node.id} />
                      </span>
                    </span>
                    {node.completed ? <CompletedTick accentHex={accent.hex} /> : null}
                  </button>
                );
              })}
            </div>
          )}
        </ProposalCard>

        {/* PROPOSAL 5: Cyber Tactical Reticle Lock */}
        <ProposalCard
          index={5}
          title="اقتراح 5: التصويب التكتيكي السريع (Tactical Reticle Lock)"
          badge="حركة سريعة + إطار حاد"
          motionSummary="عند الضغط: أربعة أقواس تصويب تنكمش بسرعة من الخارج لتمسك النجمة مع ومضة حلقية واحدة (420ms)، ثم يظل قوس الإمساك والخط السفلي ثابتين تماماً."
          accentHex={accent.hex}
          accentSoft={accent.soft}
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
                    className="group relative flex h-24 w-24 flex-col items-center justify-center focus:outline-none"
                  >
                    {/* Impact flash ring once */}
                    {active ? (
                      <span
                        key={`ring-${playNonce}`}
                        style={{
                          animation: "labShockwaveOnce 420ms ease-out forwards",
                          borderColor: accent.hex,
                        }}
                        className="pointer-events-none absolute inset-2 rounded-full border"
                      />
                    ) : null}

                    {/* Clamping reticle brackets */}
                    {active ? (
                      <span
                        key={`clamp-${playNonce}`}
                        style={{ animation: "labReticleClampOnce 340ms cubic-bezier(0.22,1,0.36,1) forwards" }}
                        className="pointer-events-none absolute inset-1"
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                          <path
                            d="M16 32 L16 16 L32 16 M68 16 L84 16 L84 32 M84 68 L84 84 L68 84 M32 84 L16 84 L16 68"
                            stroke={accent.hex}
                            strokeWidth="2.4"
                          />
                        </svg>
                      </span>
                    ) : null}

                    <span
                      className={`relative z-10 flex h-14 w-14 items-center justify-center transition-colors ${
                        active ? "text-white" : "text-white/55 group-hover:text-white"
                      }`}
                    >
                      <StarDiamondShape
                        stroke={active ? "#ffffff" : "rgba(255,255,255,0.28)"}
                        fill={active ? accent.soft : "transparent"}
                        strokeWidth={1.4}
                        className="absolute inset-0 h-full w-full"
                      />
                      <span className="relative z-10">
                        <SampleNodeGlyph id={node.id} />
                      </span>
                    </span>

                    {/* Static settled bottom underline bar */}
                    <span
                      className={`mt-1 h-[2px] rounded-full transition-all duration-200 ${
                        active ? "w-10 opacity-100" : "w-0 opacity-0"
                      }`}
                      style={{ backgroundColor: accent.hex }}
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
