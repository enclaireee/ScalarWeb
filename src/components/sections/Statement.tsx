"use client";

import { m, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { memo, useCallback, useRef, useState } from "react";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import { clamp01, lerp } from "@/components/glyph/pose";
import { glideTo } from "@/components/motion/SmoothScroll";
import { statementActiveAt, statementBeat, statementProgressOf } from "./statement-timeline";

type StatementItem = {
  id: string;
  text: string;
  note: string;
  words: readonly string[];
};

/*
 * README "Why Scalar?" and LICENSE, distilled to pure typography and the living 3D glass ƒ.
 * No cards, no dials, no badges, no decorative chrome: one monumental truth at a time emerging
 * out of Z-depth while its sentence illuminates word by word, and the molten glass ƒ above it
 * turns, glides, and shrinks to a featherweight gem on "Under 15 MB."
 */
const LINES: StatementItem[] = [
  {
    id: "offline",
    text: "Offline.",
    note: "Every calculation runs on your Mac. No account, no cloud, nothing you type leaves it.",
  },
  {
    id: "native",
    text: "Native.",
    note: "AppKit, SwiftUI and a C++17 engine. No Electron, no WebKit, no browser in disguise.",
  },
  {
    id: "size",
    text: "Under 15 MB.",
    note: "A small download that updates itself in one click, every update verified with SHA-256.",
  },
  {
    id: "oss",
    text: "Free and open source.",
    note: "MIT licensed. Read the code, build it yourself, or send a fix.",
  },
].map((item) => ({ ...item, words: item.note.split(" ") }));

const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function Statement() {
  return (
    <>
      <StatementStage />
      <StatementStill />
    </>
  );
}

function StatementStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const n = LINES.length;
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = useState(0);
  useMotionValueEvent(p, "change", (v) => {
    const next = statementActiveAt(v, n);
    setActive((prev) => (prev === next ? prev : next));
  });

  const jumpTo = useCallback(
    (index: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      const distance = section.offsetHeight - window.innerHeight;
      glideTo(top + distance * statementProgressOf(index, n));
    },
    [n],
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="statement-title"
      data-glyph-section="statement"
      data-statement-count={n}
      className="st-scroll st-stage relative"
    >
      <h2 id="statement-title" className="sr-only">
        Why Scalar
      </h2>

      <div className="st-view sticky top-0 isolate flex h-svh flex-col items-center justify-center overflow-hidden px-6">
        {/* Dedicated upper sanctuary for the living 3D molten glass ƒ (read live by GlyphConductor) */}
        <span aria-hidden="true" data-glyph="statement-spot" className="st-spot" />

        {/* Monumental centered typography flying cleanly through Z-depth */}
        <div className="st-chamber grid w-full max-w-[1120px] place-items-center">
          {LINES.map((item, index) => (
            <BeatSlide
              key={item.id}
              item={item}
              index={index}
              n={n}
              progress={p}
              current={active === index}
            />
          ))}
        </div>

        {/* Whisper-quiet 4-dot navigation indicator at the bottom edge */}
        <nav aria-label="Why Scalar" className="st-dots">
          {LINES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(index)}
              aria-label={item.text}
              aria-current={active === index ? "step" : undefined}
              className="st-dot-btn"
            >
              <span className={`st-dot ${active === index ? "st-dot-active" : ""}`} />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

const BeatSlide = memo(function BeatSlide({
  item,
  index,
  n,
  progress,
  current,
}: {
  item: StatementItem;
  index: number;
  n: number;
  progress: MotionValue<number>;
  current: boolean;
}) {
  const opacity = useTransform(progress, (v) => r3(statementBeat(v, index, n).opacity));
  const visibility = useTransform(opacity, (o) => (o <= 0.002 ? "hidden" : "visible"));

  const transform = useTransform(progress, (v) => {
    const { enter, exit } = statementBeat(v, index, n);
    // Emerges from behind (0.82 → 1.0), then rushes forward past the lens (1.0 → 1.24).
    const scale = lerp(0.82, 1, enter) + exit * 0.24;
    const y = (1 - enter) * 34 - exit * 38;
    return `translate3d(0, ${r3(y)}px, 0) scale(${r3(scale)})`;
  });

  const scrub = useTransform(progress, (v) => statementBeat(v, index, n).scrub);

  return (
    <m.article
      style={{ opacity, visibility, transform }}
      className={`st-slide col-start-1 row-start-1 flex flex-col items-center text-center ${
        current ? "" : "pointer-events-none"
      }`}
    >
      <h3 className="st-headline font-display font-semibold text-ink">{item.text}</h3>
      <p className="st-note mt-5 max-w-[38ch] text-ink-2 sm:mt-7">
        {item.words.map((word, wi) => (
          <ScrubWord
            key={`${wi}-${word}`}
            word={word}
            index={wi}
            total={item.words.length}
            scrub={scrub}
            isLast={wi === item.words.length - 1}
          />
        ))}
      </p>
    </m.article>
  );
});

/** Illuminates each word smoothly in a wave as the visitor scrubs through the truth's dwell. */
function ScrubWord({
  word,
  index,
  total,
  scrub,
  isLast,
}: {
  word: string;
  index: number;
  total: number;
  scrub: MotionValue<number>;
  isLast: boolean;
}) {
  const start = (index / Math.max(1, total)) * 0.72;
  const end = Math.min(1, start + 0.28);
  const opacity = useTransform(scrub, (s) => r3(0.2 + clamp01((s - start) / (end - start)) * 0.8));

  return (
    <m.span style={{ opacity }} className="inline-block">
      {word}
      {isLast ? "" : "\u00A0"}
    </m.span>
  );
}

/** Clean, unpinned editorial layout for Reduce Motion and no-JavaScript environments. */
function StatementStill() {
  return (
    <section aria-labelledby="statement-still-title" className="st-still px-6 py-28 sm:py-40">
      <h2 id="statement-still-title" className="sr-only">
        Why Scalar
      </h2>
      <div className="mx-auto flex max-w-[960px] flex-col items-center text-center">
        <Image
          src={glyphImage}
          alt=""
          sizes="160px"
          loading="lazy"
          className="mb-14 h-[140px] w-auto sm:mb-20 sm:h-[180px]"
        />
        <ul className="flex flex-col gap-16 sm:gap-24">
          {LINES.map((line) => (
            <li key={line.id} className="flex flex-col items-center gap-4">
              <span className="font-display text-[clamp(44px,8vw,108px)] leading-[0.96] font-semibold tracking-[-0.048em] text-ink">
                {line.text}
              </span>
              <span className="max-w-[40ch] text-[17px] leading-relaxed text-ink-2 sm:text-[20px]">
                {line.note}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
