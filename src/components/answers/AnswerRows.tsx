"use client";

import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type CSSProperties } from "react";
import { usePrefersReducedMotion } from "@/components/motion/hooks";

export type Answer = { input: string; html: string; secondary?: string };

/* How far each row travels across the section's scroll, in % of its own width. */
const DRIFT: [number, number][] = [
  [-4, -30],
  [-34, -8],
  [-10, -36],
];

export function AnswerRows({ rows }: { rows: Answer[][] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });

  return (
    <section
      ref={sectionRef}
      id="math"
      aria-labelledby="math-title"
      className="relative isolate overflow-hidden py-28 sm:py-40"
    >
      <h2
        id="math-title"
        data-reveal
        className="mx-auto max-w-[14ch] px-6 text-center text-[clamp(44px,7vw,96px)] leading-[0.98] font-semibold tracking-[-0.04em] text-ink"
      >
        Type it the way you’d write it.
      </h2>
      <p
        data-reveal
        style={{ "--i": 1 } as CSSProperties}
        className="mx-auto mt-6 max-w-[52ch] px-6 text-center text-[17px] leading-relaxed text-ink-2 sm:text-[19px]"
      >
        No syntax to learn. Algebra, calculus, linear algebra, circuits, transforms and unit
        conversions, with exact answers first and decimals beside them.
      </p>

      <div className="relative mt-16 flex flex-col gap-4 sm:mt-24 sm:gap-5">
        {rows.map((row, index) => (
          <Row
            key={index}
            answers={row}
            progress={scrollYProgress}
            drift={DRIFT[index % DRIFT.length]!}
            still={reduced}
          />
        ))}
      </div>
    </section>
  );
}

function Row({
  answers,
  progress,
  drift,
  still,
}: {
  answers: Answer[];
  progress: MotionValue<number>;
  drift: [number, number];
  still: boolean;
}) {
  const x = useTransform(progress, [0, 1], [`${drift[0]}%`, `${drift[1]}%`]);
  // Twice over, so the row never runs out while it drifts.
  const items = [...answers, ...answers];
  return (
    <m.ul style={still ? { x: "0%" } : { x }} className="flex w-max items-center gap-4 sm:gap-5">
      {items.map((answer, index) => (
        <li key={index} aria-hidden={index >= answers.length || undefined}>
          <AnswerPill answer={answer} />
        </li>
      ))}
    </m.ul>
  );
}

function AnswerPill({ answer }: { answer: Answer }) {
  return (
    <div className="glass relative flex min-h-[72px] items-center gap-5 rounded-[30px] py-3.5 pr-7 pl-6 sm:min-h-[84px] sm:gap-6 sm:pr-8 sm:pl-7">
      <code className="font-system text-[15px] whitespace-nowrap text-ink-2 sm:text-[17px]">
        {answer.input}
      </code>
      <span aria-hidden="true" className="h-7 w-px shrink-0 bg-line-strong" />
      <span
        className="answer-math text-[19px] whitespace-nowrap text-ink sm:text-[22px]"
        dangerouslySetInnerHTML={{ __html: answer.html }}
      />
      {answer.secondary ? (
        <span className="font-system text-[14px] whitespace-nowrap text-ink-3 sm:text-[15px]">
          {answer.secondary}
        </span>
      ) : null}
    </div>
  );
}
