"use client";

import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { Icon } from "@/components/ui/Icon";

export type Edit = {
  /** What is typed after `R = `. */
  input: string;
  resultHtml: string;
  /** Cutoff in Hz for this R. */
  fc: number;
  fcHtml: string;
};

type StageProps = { edits: Edit[]; capacitorHtml: string };

/* Scroll choreography, as fractions of the section's scroll distance. */
const T = {
  enter: [0, 0.12],
  lines: [0.07, 0.1, 0.13, 0.16],
  magnitude: [0.19, 0.38],
  phase: [0.25, 0.43],
  marker: [0.38, 0.43],
  caption1: [0, 0.06, 0.44, 0.49],
  caption2: [0.5, 0.55],
  /** Select the value, type the new one, let the plot follow. */
  edits: [
    { select: 0.53, swap: 0.565, settle: 0.64 },
    { select: 0.71, swap: 0.745, settle: 0.82 },
  ],
} as const;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const range = (p: number, [a, b]: readonly [number, number]) => clamp01((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 4);

/* Plot geometry, in SVG units. 10 Hz to 100 kHz; magnitude +6…−62 dB; phase +8…−98°. */
const W = 560;
const MAG = { top: 0, height: 172, max: 6, min: -62 };
const PHASE = { top: 204, height: 96, max: 8, min: -98 };
const H = PHASE.top + PHASE.height;
const DECADES = { from: 1, to: 5 };
const SAMPLES = 120;

const xAt = (logF: number) => ((logF - DECADES.from) / (DECADES.to - DECADES.from)) * W;
const magY = (db: number) => MAG.top + ((MAG.max - db) / (MAG.max - MAG.min)) * MAG.height;
const phaseY = (deg: number) =>
  PHASE.top + ((PHASE.max - deg) / (PHASE.max - PHASE.min)) * PHASE.height;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** A first-order low-pass, 1/(1 + s/ωc), sampled across the plot. */
function curve(fc: number, part: "magnitude" | "phase" | "area") {
  let d = "";
  for (let i = 0; i <= SAMPLES; i++) {
    const logF = DECADES.from + ((DECADES.to - DECADES.from) * i) / SAMPLES;
    const ratio = 10 ** logF / fc;
    const y =
      part === "phase"
        ? phaseY((-Math.atan(ratio) * 180) / Math.PI)
        : magY(-10 * Math.log10(1 + ratio * ratio));
    d += `${i === 0 ? "M" : "L"}${r1(xAt(logF))} ${r1(y)}`;
  }
  return part === "area" ? `${d}L${W} ${MAG.top + MAG.height}L0 ${MAG.top + MAG.height}Z` : d;
}

export function WorkbenchStage(props: StageProps) {
  const reduced = usePrefersReducedMotion();
  // Remount when the setting changes so every transform follows the right source.
  return reduced ? <StillWorkbench {...props} /> : <ScrollWorkbench {...props} />;
}

function ScrollWorkbench(props: StageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  return (
    <section
      ref={sectionRef}
      id="workbench"
      aria-labelledby="workbench-title"
      className="wb-stage relative h-[380svh]"
    >
      <div className="wb-view sticky top-0 isolate flex h-svh flex-col items-center justify-center overflow-hidden px-3 sm:px-6">
        <Scene {...props} progress={scrollYProgress} />
      </div>
    </section>
  );
}

function StillWorkbench(props: StageProps) {
  const progress = useMotionValue(0.46);
  return (
    <section
      id="workbench"
      aria-labelledby="workbench-title"
      className="relative isolate flex flex-col items-center px-3 py-28 sm:px-6"
    >
      <Scene {...props} progress={progress} still />
    </section>
  );
}

function Scene({
  edits,
  capacitorHtml,
  progress: p,
  still = false,
}: StageProps & { progress: MotionValue<number>; still?: boolean }) {
  const gradientId = useId();
  const [state, setState] = useState({ edit: 0, selecting: false });
  const [cutoff, setCutoff] = useState(Math.round(edits[0]!.fc));

  // Which R is on screen, and whether its value is selected for an edit.
  const editAt = (v: number) => {
    let edit = 0;
    let selecting = false;
    T.edits.forEach((step, index) => {
      if (v >= step.swap) edit = index + 1;
      else if (v >= step.select) selecting = true;
    });
    return { edit: Math.min(edit, edits.length - 1), selecting };
  };

  // The cutoff glides in log space after each edit, so the curve visibly follows.
  const fc = useTransform(p, (v) => {
    let log = Math.log10(edits[0]!.fc);
    T.edits.forEach((step, index) => {
      const next = edits[index + 1];
      if (!next) return;
      const t = ease(range(v, [step.swap, step.settle]));
      log += (Math.log10(next.fc) - log) * t;
    });
    return 10 ** log;
  });

  useMotionValueEvent(p, "change", (v) => {
    const next = editAt(v);
    setState((prev) =>
      prev.edit === next.edit && prev.selecting === next.selecting ? prev : next,
    );
  });
  useMotionValueEvent(fc, "change", (value) => setCutoff(Math.round(value)));

  const windowOpacity = useTransform(p, [...T.enter], [0, 1]);
  const windowY = useTransform(p, [...T.enter], [90, 0]);
  const windowScale = useTransform(p, [...T.enter], [0.94, 1]);
  const caption1 = useTransform(p, [...T.caption1], [0, 1, 1, 0]);
  const caption1Y = useTransform(p, [...T.caption1], [18, 0, 0, -18]);
  const caption2 = useTransform(p, [...T.caption2], [0, 1]);
  const caption2Y = useTransform(p, [...T.caption2], [18, 0]);

  const magnitudeDraw = useTransform(p, [...T.magnitude], [0, 1]);
  const phaseDraw = useTransform(p, [...T.phase], [0, 1]);
  const areaOpacity = useTransform(p, [T.magnitude[0], T.magnitude[0] + 0.06], [0, 1]);
  // The fill follows the pen: arc length and x run nearly together on this curve.
  const drawnWidth = useTransform(magnitudeDraw, (d) => d * W);
  const magnitudePath = useTransform(fc, (f) => curve(f, "magnitude"));
  const phasePath = useTransform(fc, (f) => curve(f, "phase"));
  const areaPath = useTransform(fc, (f) => curve(f, "area"));
  const markerX = useTransform(fc, (f) => xAt(Math.log10(f)));
  const markerLeft = useTransform(markerX, (x) => `${(x / W) * 100}%`);
  const markerOpacity = useTransform(p, [...T.marker], [0, 1]);
  const markerScale = useTransform(p, [...T.marker], [0.4, 1]);

  const active = edits[state.edit]!;

  return (
    <>
      <div className="relative mb-8 grid w-full place-items-center text-center sm:mb-12">
        <m.h2
          id="workbench-title"
          style={still ? undefined : { opacity: caption1, y: caption1Y }}
          className="col-start-1 row-start-1 text-[clamp(32px,4.6vw,60px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink"
        >
          <span className="font-system font-medium">⌘ ↩</span> opens the Workbench.
        </m.h2>
        <m.p
          aria-hidden={still || undefined}
          style={still ? { opacity: 0 } : { opacity: caption2, y: caption2Y }}
          className="col-start-1 row-start-1 font-display text-[clamp(32px,4.6vw,60px)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-ink"
        >
          Change one value. Everything follows.
        </m.p>
      </div>

      <m.div
        data-scrub
        style={still ? undefined : { opacity: windowOpacity, y: windowY, scale: windowScale }}
        className="glass relative w-full max-w-[960px] overflow-hidden rounded-[26px] sm:rounded-[30px]"
      >
        {/* Title bar: window controls and the sheet tabs. */}
        <div aria-hidden="true" className="flex h-12 items-center gap-2 px-4 sm:px-5">
          <span className="flex gap-2">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="size-3 rounded-full bg-ink/12 dark:bg-ink/20" />
            ))}
          </span>
          <span className="ml-3 flex h-7 items-center rounded-full bg-surface/80 px-3.5 text-[12.5px] font-semibold text-ink shadow-[0_0_0_0.5px_var(--line-strong)] dark:bg-ink/10">
            RC Filter
          </span>
          <span className="px-2 text-[12.5px] font-medium text-ink-3">Bode Lab</span>
          <span className="text-[15px] leading-none text-ink-3">+</span>
          <Icon name="inspector" size={16} className="ml-auto text-ink-3" />
        </div>
        <div className="h-px bg-line" />

        <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Scratchpad */}
          <ol aria-label="Scratchpad" className="flex flex-col gap-0.5 p-2.5 font-system sm:p-3.5">
            <Line appear={T.lines[0]} progress={p} still={still} number={1}>
              <code className="truncate text-[14px] text-ink-2 italic sm:text-[15px]">
                # RC low-pass filter
              </code>
            </Line>
            <Line appear={T.lines[1]} progress={p} still={still} number={2}>
              <code className="text-[14px] font-medium text-ink sm:text-[15px]">
                R ={" "}
                <span
                  className={`rounded-[4px] transition-colors duration-150 ${
                    state.selecting ? "bg-orange/25 text-ink" : ""
                  }`}
                >
                  {active.input}
                </span>
                {state.selecting || still ? null : (
                  <span key={state.edit} aria-hidden="true" className="wb-caret" />
                )}
              </code>
              <Result key={`r${state.edit}`} html={active.resultHtml} />
            </Line>
            <Line appear={T.lines[2]} progress={p} still={still} number={3}>
              <code className="text-[14px] font-medium text-ink sm:text-[15px]">C = 100n</code>
              <Result html={capacitorHtml} />
            </Line>
            <Line appear={T.lines[3]} progress={p} still={still} number={4} highlighted>
              <code className="truncate text-[14px] font-medium text-ink sm:text-[15px]">
                fc = 1/(2*pi*R*C)
              </code>
              <Result key={`f${state.edit}`} html={active.fcHtml} strong />
            </Line>
          </ol>

          {/* Bode plot */}
          <figure
            className="relative border-t border-line px-4 pt-4 pb-9 pl-12 sm:px-6 sm:pt-6 sm:pb-10 sm:pl-14 md:border-t-0 md:border-l"
            aria-label={`Bode plot of the filter: the magnitude falls 3 dB at ${cutoff} hertz and the phase turns from 0 to minus 90 degrees`}
            role="img"
          >
            <div className="relative">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="block h-auto w-full overflow-visible"
                aria-hidden="true"
                focusable="false"
              >
                <defs>
                  <linearGradient id={`${gradientId}-stroke`} x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="var(--amber)" />
                    <stop offset="0.45" stopColor="var(--orange)" />
                    <stop offset="1" stopColor="var(--ember)" />
                  </linearGradient>
                  <linearGradient id={`${gradientId}-area`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="var(--orange)" stopOpacity="0.22" />
                    <stop offset="1" stopColor="var(--orange)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Grid: one line per decade, and the level marks. */}
                <g stroke="var(--line-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke">
                  {[0, 1, 2, 3, 4].map((decade) => (
                    <g key={decade}>
                      <line
                        x1={(W * decade) / 4}
                        x2={(W * decade) / 4}
                        y1={MAG.top}
                        y2={MAG.top + MAG.height}
                      />
                      <line x1={(W * decade) / 4} x2={(W * decade) / 4} y1={PHASE.top} y2={H} />
                    </g>
                  ))}
                  {[0, -20, -40, -60].map((db) => (
                    <line
                      key={db}
                      x1="0"
                      x2={W}
                      y1={magY(db)}
                      y2={magY(db)}
                      strokeDasharray={db === 0 ? undefined : "3 5"}
                    />
                  ))}
                  {[0, -45, -90].map((deg) => (
                    <line
                      key={deg}
                      x1="0"
                      x2={W}
                      y1={phaseY(deg)}
                      y2={phaseY(deg)}
                      strokeDasharray={deg === 0 ? undefined : "3 5"}
                    />
                  ))}
                </g>

                <clipPath id={`${gradientId}-drawn`}>
                  <m.rect x="0" y={MAG.top - 10} height={MAG.height + 20} width={drawnWidth} />
                </clipPath>
                <m.path
                  d={areaPath}
                  fill={`url(#${gradientId}-area)`}
                  clipPath={`url(#${gradientId}-drawn)`}
                  style={{ opacity: areaOpacity }}
                />
                <m.path
                  d={magnitudePath}
                  fill="none"
                  stroke={`url(#${gradientId}-stroke)`}
                  strokeWidth="3"
                  style={{ pathLength: magnitudeDraw }}
                />
                <m.path
                  d={phasePath}
                  fill="none"
                  stroke="var(--ink-2)"
                  strokeWidth="2"
                  style={{ pathLength: phaseDraw }}
                />

                {/* The −3 dB point, on both plots. */}
                <m.g style={{ opacity: markerOpacity }}>
                  <m.line
                    x1={markerX}
                    x2={markerX}
                    y1={magY(-3)}
                    y2={H}
                    stroke="var(--orange)"
                    strokeWidth="1.25"
                    strokeDasharray="2 4"
                  />
                  <m.circle
                    cx={markerX}
                    cy={magY(-3)}
                    r="6.5"
                    fill="var(--surface)"
                    stroke="var(--orange)"
                    strokeWidth="2.5"
                    style={{ scale: markerScale }}
                  />
                  <m.circle
                    cx={markerX}
                    cy={phaseY(-45)}
                    r="4"
                    fill="var(--ink-2)"
                    style={{ scale: markerScale }}
                  />
                </m.g>
              </svg>

              {/* Labels in HTML so they stay crisp at any size. */}
              <m.span
                aria-hidden="true"
                style={{
                  left: markerLeft,
                  top: `${(magY(-3) / H) * 100}%`,
                  opacity: markerOpacity,
                }}
                className="absolute -translate-x-1/2 -translate-y-[calc(100%+14px)] rounded-full bg-ink px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-canvas tabular-nums sm:text-[13px]"
              >
                −3 dB · {cutoff} Hz
              </m.span>
              <Axis />
            </div>
          </figure>
        </div>
      </m.div>
    </>
  );
}

function Line({
  appear,
  progress,
  still,
  number,
  highlighted = false,
  children,
}: {
  appear: number;
  progress: MotionValue<number>;
  still: boolean;
  number: number;
  highlighted?: boolean;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, [appear, appear + 0.03], [0, 1]);
  const x = useTransform(progress, [appear, appear + 0.03], [-10, 0]);
  return (
    <m.li
      data-scrub
      style={still ? undefined : { opacity, x }}
      className={`flex h-11 items-center gap-3 rounded-[12px] px-3 sm:h-12 ${
        highlighted ? "bg-accent-wash" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-3 shrink-0 text-right font-mono text-[11px] ${
          highlighted ? "text-accent-text" : "text-ink-3"
        }`}
      >
        {number}
      </span>
      {children}
    </m.li>
  );
}

function Result({ html, strong = false }: { html: string; strong?: boolean }) {
  return (
    <span
      className={`wb-result ml-auto shrink-0 pl-3 text-[15px] sm:text-[16px] ${
        strong ? "font-semibold text-ink" : "text-ink-2"
      }`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function Axis() {
  const freq = ["10", "100", "1k", "10k", "100k"];
  return (
    <div
      aria-hidden="true"
      className="font-system text-[11px] whitespace-nowrap text-ink-3 tabular-nums sm:text-[12px]"
    >
      {freq.map((label, index) => (
        <span
          key={label}
          className="absolute top-full mt-2 -translate-x-1/2"
          style={{ left: `${index * 25}%` }}
        >
          {label}
          {index === freq.length - 1 ? " Hz" : ""}
        </span>
      ))}
      {[0, -20, -40].map((db) => (
        <span
          key={db}
          className="absolute right-full mr-2.5 -translate-y-1/2"
          style={{ top: `${(magY(db) / H) * 100}%` }}
        >
          {db === 0 ? "0 dB" : `−${-db}`}
        </span>
      ))}
      {[0, -45, -90].map((deg) => (
        <span
          key={deg}
          className="absolute right-full mr-2.5 -translate-y-1/2"
          style={{ top: `${(phaseY(deg) / H) * 100}%` }}
        >
          {deg === 0 ? "0°" : `−${-deg}°`}
        </span>
      ))}
    </div>
  );
}
