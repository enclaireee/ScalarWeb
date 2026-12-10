"use client";

import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { Icon } from "@/components/ui/Icon";
import { useInViewport, usePageVisible, usePrefersReducedMotion } from "@/components/motion/hooks";
import type { QuickPill } from "@/lib/examples";

export type RenderedExample = {
  id: string;
  title: string;
  input: string;
  /** KaTeX HTML, rendered on the server. */
  interpretedHtml?: string;
  resultHtml: string;
  secondary?: string;
  pills: QuickPill[];
};

type Step = {
  index: number;
  /** Characters of the input typed so far. */
  typed: number;
  phase: "typing" | "result";
};

/* Timings from the welcome tour's typewriter (TryItStepView). */
const HOLD_MS = 2600;
const CLEAR_MS = 220;
const SETTLE_MS = 120;
const keystrokeDelay = () => 34 + Math.random() * 34;

/** Bar height when empty and corner radius, from FloatingPanelController. */
const BAR_WIDTH = 600;
const BAR_RADIUS = 24;
/** Room for the tallest expanded bar (the solve example) plus a little headroom, so nothing below shifts. */
const STAGE_HEIGHT = 270;

const MORPH = { duration: 0.32, ease: [0.22, 1, 0.36, 1] } as const;
const REVEAL = { duration: 0.2, ease: "easeOut", delay: 0.06 } as const;

/**
 * The Quick Bar at its real size, typing through examples from the README. Results are
 * typeset on the server; nothing is computed here. Pauses off screen, in a background tab and
 * on request, and doesn't play by itself when the visitor prefers reduced motion.
 */
export function QuickBarDemo({ examples }: { examples: RenderedExample[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(stageRef, 0.25);
  const pageVisible = usePageVisible();
  const reduce = usePrefersReducedMotion();

  const [step, setStep] = useState<Step>({
    index: 0,
    typed: examples[0]?.input.length ?? 0,
    phase: "result",
  });
  /** `null` until the visitor chooses: then autoplay follows their Reduce Motion setting. */
  const [autoplayChoice, setAutoplayChoice] = useState<boolean | null>(null);
  const playing = autoplayChoice ?? !reduce;
  const running = inView && pageVisible;

  const [radius, setRadius] = useState<number | undefined>(undefined);

  // Corner radius in px, so Motion can keep the corners round while the bar morphs.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? BAR_WIDTH;
      setRadius(BAR_RADIUS * Math.min(1, width / BAR_WIDTH));
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // The typewriter: one timer per step, cancelled whenever anything it depends on changes.
  useEffect(() => {
    const example = examples[step.index];
    if (!running || !example) return;

    let next: Step;
    let delay: number;
    if (step.phase === "result") {
      if (!playing) return;
      const index = (step.index + 1) % examples.length;
      const length = examples[index]?.input.length ?? 0;
      next = reduce
        ? { index, typed: length, phase: "result" }
        : { index, typed: 0, phase: "typing" };
      delay = HOLD_MS;
    } else if (step.typed < example.input.length) {
      next = { ...step, typed: step.typed + 1 };
      delay = step.typed === 0 ? CLEAR_MS : keystrokeDelay();
    } else {
      next = { ...step, phase: "result" };
      delay = SETTLE_MS;
    }

    const timer = window.setTimeout(() => setStep(next), delay);
    return () => window.clearTimeout(timer);
  }, [examples, step, running, playing, reduce]);

  function choose(index: number) {
    const length = examples[index]?.input.length ?? 0;
    setAutoplayChoice(false);
    setStep(
      reduce ? { index, typed: length, phase: "result" } : { index, typed: 0, phase: "typing" },
    );
  }

  const example = examples[step.index];
  if (!example) return null;

  const text = example.input.slice(0, step.typed);
  const hasInput = step.typed > 0;
  const expanded = step.phase === "result";

  return (
    <div>
      <div
        ref={stageRef}
        className="quickbar-stage relative mx-auto w-full max-w-[600px]"
        style={{ aspectRatio: `${BAR_WIDTH} / ${STAGE_HEIGHT}` }}
      >
        <m.div
          layout
          transition={MORPH}
          className="quickbar quickbar-glass absolute inset-x-0 top-0 overflow-hidden rounded-[calc(24*var(--u))]"
          style={radius === undefined ? undefined : { borderRadius: radius }}
        >
          <p className="sr-only">
            {example.title} example. Input: {example.input}
          </p>

          {/* Input row (62pt) */}
          <m.div
            layout="position"
            transition={MORPH}
            aria-hidden="true"
            className="flex h-62 items-center gap-12 px-20"
          >
            <span className="relative grid size-24 shrink-0 place-items-center">
              <ScalarMark
                weight={1.1}
                className={`absolute size-20 text-ink-3 transition-opacity duration-150 ease-out ${hasInput ? "opacity-0" : "opacity-100"}`}
              />
              <ScalarMark
                weight={1.1}
                className={`absolute size-20 text-accent transition-opacity duration-150 ease-out ${hasInput ? "opacity-100" : "opacity-0"}`}
              />
            </span>

            <span className="flex min-w-0 flex-1 items-center text-[calc(22*var(--u))] leading-none whitespace-pre tabular-nums">
              {hasInput ? (
                <>
                  <span className="truncate text-ink">{text}</span>
                  <Caret />
                </>
              ) : (
                <>
                  <Caret />
                  <span className="truncate text-ink-3">Calculate, solve, or plot…</span>
                </>
              )}
            </span>

            <span className="grid size-28 shrink-0 place-items-center text-ink-3">
              <Icon name={hasInput ? "clear" : "expand"} className="size-16" />
            </span>
          </m.div>

          <AnimatePresence initial={false} mode="popLayout">
            {expanded ? (
              <m.div
                key={example.id}
                layout="position"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12, ease: "easeOut" } }}
                transition={{ opacity: REVEAL, y: REVEAL, layout: MORPH }}
              >
                <div className="mx-20 h-[0.5px] bg-hairline" />

                <div className="flex min-h-70 flex-col justify-center gap-8 px-20 py-16">
                  {example.interpretedHtml ? (
                    <div
                      className="overflow-hidden text-[calc(12.5*var(--u))] text-ink-2"
                      dangerouslySetInnerHTML={{ __html: example.interpretedHtml }}
                    />
                  ) : null}
                  <div
                    className="flex min-h-38 items-center overflow-hidden py-2 text-[calc(24*var(--u))] text-ink"
                    dangerouslySetInnerHTML={{ __html: example.resultHtml }}
                  />
                  {example.secondary ? (
                    <p className="text-[calc(13.5*var(--u))] text-ink-2 tabular-nums">
                      {example.secondary}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-8 px-20 pb-16">
                  <ul className="flex min-w-0 items-center gap-8" aria-label="Suggested actions">
                    {example.pills.map((pill) => (
                      <li
                        key={pill.title}
                        className="glass-capsule flex h-28 items-center gap-5 rounded-full px-12 text-[calc(11.5*var(--u))] font-medium whitespace-nowrap text-ink"
                      >
                        <Icon name={pill.icon} className="size-13 text-ink-2" />
                        {pill.title}
                        {pill.shortcut ? (
                          <span className="text-[calc(10.5*var(--u))] text-ink-3">
                            ⌘{pill.shortcut}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>

                  <span aria-hidden="true" className="ml-auto flex shrink-0 items-center gap-8">
                    <span className="glass-capsule flex h-28 items-center rounded-full font-mono text-[calc(10.5*var(--u))] font-semibold text-ink-2">
                      <span className="px-9">RAD</span>
                      <span className="h-12 w-[0.5px] bg-hairline" />
                      <span className="px-9">j</span>
                    </span>
                    <span className="glass-capsule grid size-28 place-items-center rounded-full text-ink-2">
                      <Icon name="expand" strokeWidth={2} className="size-13" />
                    </span>
                  </span>
                </div>
              </m.div>
            ) : null}
          </AnimatePresence>
        </m.div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-1.5 px-2">
        <div role="group" aria-label="Examples" className="contents">
          {examples.map((item, index) => {
            const active = index === step.index;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                title={item.input}
                onClick={() => choose(index)}
                className={`relative isolate h-8 rounded-full px-3.5 text-[13px] ${
                  active
                    ? "font-semibold text-white"
                    : "border-[0.5px] border-hairline bg-quiet font-medium text-ink-2 hover:bg-quiet-hover hover:text-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 -z-10 rounded-full accent-gloss transition-opacity duration-150 ease-out ${active ? "opacity-100" : "opacity-0"}`}
                />
                {item.title}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setAutoplayChoice(!playing)}
          aria-label={playing ? "Pause examples" : "Play examples"}
          className="ml-1 grid size-8 place-items-center rounded-full text-ink-2 hover:bg-quiet-hover hover:text-ink"
        >
          <Icon name={playing ? "pause" : "play"} size={15} />
        </button>
      </div>
    </div>
  );
}

/** A steady text caret: the field is focused, but nothing here blinks forever. */
function Caret() {
  return <span className="mx-1 h-26 w-[1.5px] shrink-0 rounded-full bg-accent" />;
}
