"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/components/motion/hooks";

/*
 * README "Why Scalar?" and LICENSE. Each line lights up as it reaches the middle of the screen,
 * from a dim that still reads (3:1 or better) to full ink, with a sentence that says what it means.
 */
const LINES: { text: string; note: string }[] = [
  {
    text: "Offline.",
    note: "Every calculation runs on your Mac. No account, no cloud, nothing you type leaves it.",
  },
  {
    text: "Native.",
    note: "AppKit, SwiftUI and a C++17 engine. No Electron, no WebKit, no browser in disguise.",
  },
  {
    text: "Under 15 MB.",
    note: "A small download that updates itself in one click, every update verified with SHA-256.",
  },
  {
    text: "Free and open source.",
    note: "MIT licensed. Read the code, build it yourself, or send a fix.",
  },
];

export function Statement() {
  const reduced = usePrefersReducedMotion();
  return (
    <section aria-labelledby="statement-title" className="px-6 py-28 sm:py-44">
      <h2 id="statement-title" className="sr-only">
        Why Scalar
      </h2>
      <ul className="mx-auto flex max-w-[1180px] flex-col gap-10 sm:gap-14">
        {LINES.map((line) => (
          <Line key={line.text} {...line} still={reduced} />
        ))}
      </ul>
    </section>
  );
}

function Line({ text, note, still }: { text: string; note: string; still: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "start 0.5"] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.45, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [-28, 0]);
  const noteOpacity = useTransform(scrollYProgress, [0.35, 1], [0, 1]);
  const noteY = useTransform(scrollYProgress, [0.35, 1], [12, 0]);
  return (
    <li ref={ref} className="flex flex-col gap-2 sm:gap-3">
      <m.span
        data-scrub
        style={still ? { opacity: 1, x: 0 } : { opacity, x }}
        className="font-display text-[clamp(52px,10.5vw,156px)] leading-[0.98] font-semibold tracking-[-0.05em] text-ink"
      >
        {text}
      </m.span>
      <m.span
        data-scrub
        style={still ? { opacity: 1, y: 0 } : { opacity: noteOpacity, y: noteY }}
        className="max-w-[46ch] pl-[0.2em] text-[16px] leading-relaxed text-ink-2 sm:text-[19px]"
      >
        {note}
      </m.span>
    </li>
  );
}
