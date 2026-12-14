"use client";

import { m, useMotionValue, useScroll, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import { usePrefersReducedMotion } from "@/components/motion/hooks";

export type Answer = { input: string; html: string; secondary?: string };

/*
 * The ƒ as a prism. Rows of math flow right to left through the glass, which stands still in the
 * middle of the screen: what enters on the right is typed input, what leaves on the left is
 * Scalar's typeset answer. Two copies of every row, identical in size, are laid over each other;
 * the typed copy shows right of the glass and the solved copy left of it, so each pill turns into
 * its answer as it passes behind the glyph.
 */

/* How far each row travels across the pinned scroll, in % of its own width. All go left. */
const DRIFT: [number, number][] = [
  [-3, -27],
  [-13, -33],
  [-7, -31],
];

/** Rows repeat so they never run out while they drift. */
const REPEAT = 3;

export function AnswerRows({ rows }: { rows: Answer[][] }) {
  const reduced = usePrefersReducedMotion();
  return reduced ? <StillPrism rows={rows} /> : <ScrollPrism rows={rows} />;
}

function ScrollPrism({ rows }: { rows: Answer[][] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  return (
    <section
      ref={sectionRef}
      id="math"
      aria-labelledby="math-title"
      data-glyph-section="answers"
      className="ans-stage relative"
    >
      <div className="ans-view sticky top-0 flex h-svh flex-col justify-center overflow-hidden pt-16">
        <Prism rows={rows} progress={scrollYProgress} />
      </div>
    </section>
  );
}

function StillPrism({ rows }: { rows: Answer[][] }) {
  const progress = useMotionValue(0.5);
  return (
    // Clipped sideways: the rows are wider than the screen and would scroll the whole page.
    <section
      id="math"
      aria-labelledby="math-title"
      className="relative overflow-x-clip py-28 sm:py-40"
    >
      <Prism rows={rows} progress={progress} still />
    </section>
  );
}

function Prism({
  rows,
  progress,
  still = false,
}: {
  rows: Answer[][];
  progress: MotionValue<number>;
  still?: boolean;
}) {
  return (
    <>
      <h2
        id="math-title"
        className="mx-auto max-w-[16ch] px-6 text-center text-[clamp(38px,5.6vw,80px)] leading-[0.98] font-semibold tracking-[-0.04em] text-ink"
      >
        Type it the way you’d write it.
      </h2>
      <p className="mx-auto mt-5 max-w-[50ch] px-6 text-center text-[16px] leading-relaxed text-ink-2 sm:text-[18px]">
        No syntax to learn. Algebra, calculus, linear algebra, circuits, transforms and units go in
        as you’d type them and come out exact, with decimals beside them.
      </p>

      <div className="relative mt-12 sm:mt-16" aria-hidden="true">
        {/* Solved: left of the glass. */}
        <div className="ans-solved flex flex-col gap-3 sm:gap-4">
          {rows.map((row, index) => (
            <Row
              key={index}
              answers={row}
              progress={progress}
              drift={DRIFT[index % DRIFT.length]!}
              still={still}
              solved
            />
          ))}
        </div>
        {/* Typed: right of the glass. Same rows, same sizes, laid exactly over the solved ones. */}
        <div className="ans-typed absolute inset-0 flex flex-col gap-3 sm:gap-4">
          {rows.map((row, index) => (
            <Row
              key={index}
              answers={row}
              progress={progress}
              drift={DRIFT[index % DRIFT.length]!}
              still={still}
              solved={false}
            />
          ))}
        </div>
        {/* Where the ƒ stands, read by GlyphConductor. Its render stands in when the live glass
            doesn't run (Reduce Motion, no JavaScript). */}
        <div data-glyph="answers-lens" className="ans-lens">
          <Image
            src={glyphImage}
            alt=""
            sizes="200px"
            loading="lazy"
            className="glyph-still h-full w-auto"
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mx-auto mt-6 grid w-full max-w-[560px] grid-cols-2 px-6 font-system text-[13px] text-ink-3 sm:mt-8 sm:text-[14px]"
      >
        <span className="pr-10 text-right sm:pr-14">← Scalar’s answer</span>
        <span className="pl-10 sm:pl-14">What you type →</span>
      </div>

      {/* The same examples for assistive technology: what you type, and what comes back. */}
      <ul className="sr-only">
        {rows.flat().map((answer) => (
          <li key={answer.input}>
            {answer.input}: <span dangerouslySetInnerHTML={{ __html: answer.html }} />
            {answer.secondary ? ` (${answer.secondary})` : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function Row({
  answers,
  progress,
  drift,
  still,
  solved,
}: {
  answers: Answer[];
  progress: MotionValue<number>;
  drift: [number, number];
  still: boolean;
  solved: boolean;
}) {
  const x = useTransform(progress, [0, 1], [`${drift[0]}%`, `${drift[1]}%`]);
  const items = Array.from({ length: REPEAT }, () => answers).flat();
  return (
    <m.ul
      data-scrub
      style={still ? { x: `${(drift[0] + drift[1]) / 2}%` } : { x }}
      className="flex w-max items-center gap-3 sm:gap-4"
    >
      {items.map((answer, index) => (
        <li key={index}>
          <Pill answer={answer} solved={solved} />
        </li>
      ))}
    </m.ul>
  );
}

/**
 * Both faces of a pill are always laid out (one hidden), so a typed pill and its solved twin are
 * exactly the same size and the two rows line up pill for pill.
 */
function Pill({ answer, solved }: { answer: Answer; solved: boolean }) {
  return (
    <div className={`ans-pill ${solved ? "ans-pill--solved" : "ans-pill--typed"}`}>
      <code
        className={`col-start-1 row-start-1 font-mono text-[14px] whitespace-nowrap text-ink-2 sm:text-[16px] ${
          solved ? "invisible" : ""
        }`}
      >
        {answer.input}
      </code>
      <span
        className={`col-start-1 row-start-1 flex items-center gap-4 whitespace-nowrap ${
          solved ? "" : "invisible"
        }`}
      >
        <span
          className="answer-math text-[18px] text-ink sm:text-[21px]"
          dangerouslySetInnerHTML={{ __html: answer.html }}
        />
        {answer.secondary ? (
          <span className="font-system text-[13px] text-ink-3 sm:text-[14px]">
            {answer.secondary}
          </span>
        ) : null}
      </span>
    </div>
  );
}
