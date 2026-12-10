"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/components/motion/hooks";

/*
 * README "Why Scalar?" and LICENSE. Each line lights up as it reaches the middle of the screen,
 * from a dim that still reads (3:1 or better) to full ink.
 */
const LINES = ["Offline.", "Native.", "Under 15 MB.", "Free and open source."];

export function Statement() {
  const reduced = usePrefersReducedMotion();
  return (
    <section aria-labelledby="statement-title" className="px-6 py-28 sm:py-44">
      <h2 id="statement-title" className="sr-only">
        Why Scalar
      </h2>
      <ul className="mx-auto flex max-w-[1180px] flex-col gap-1 sm:gap-2">
        {LINES.map((line) => (
          <Line key={line} text={line} still={reduced} />
        ))}
      </ul>
      <p
        data-reveal
        className="mx-auto mt-12 max-w-[1180px] text-[17px] leading-relaxed text-ink-2 sm:mt-16 sm:text-[19px]"
      >
        AppKit, SwiftUI and a C++17 engine. No account, no cloud, no Electron.
      </p>
    </section>
  );
}

function Line({ text, still }: { text: string; still: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "start 0.5"] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.45, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [-28, 0]);
  return (
    <m.li
      ref={ref}
      data-scrub
      style={still ? { opacity: 1, x: 0 } : { opacity, x }}
      className="font-display text-[clamp(52px,10.5vw,156px)] leading-[0.98] font-semibold tracking-[-0.05em] text-ink"
    >
      {text}
    </m.li>
  );
}
