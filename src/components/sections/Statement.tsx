"use client";

import { m, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import { usePrefersReducedMotion } from "@/components/motion/hooks";

/*
 * README "Why Scalar?" and LICENSE. The ƒ hangs in the lane on the right, at the middle of the
 * screen, and each line lights up as it scrolls level with the glass: from a dim that still reads
 * (3:1 or better) to full ink, with a sentence that says what it means.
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
    <section
      aria-labelledby="statement-title"
      data-glyph-section="statement"
      className="px-6 py-28 sm:py-44"
    >
      <h2 id="statement-title" className="sr-only">
        Why Scalar
      </h2>
      <div className="relative mx-auto max-w-[1180px]">
        <ul className="flex w-[70%] flex-col gap-12 sm:gap-16 lg:w-[66%]">
          {LINES.map((line) => (
            <Line key={line.text} {...line} still={reduced} />
          ))}
        </ul>
        {/* The ƒ's lane, read by GlyphConductor. Its render stands in without the live glass. */}
        <div
          aria-hidden="true"
          data-glyph="statement-lane"
          className="absolute inset-y-0 right-0 w-[28%] lg:w-[30%]"
        >
          <div className="sticky top-[calc(50svh-min(17svh,150px))] mx-auto aspect-[572/903] h-[min(34svh,300px)] max-w-full">
            <Image
              src={glyphImage}
              alt=""
              sizes="200px"
              loading="lazy"
              className="glyph-still h-full w-auto"
            />
          </div>
        </div>
      </div>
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
    <li ref={ref} data-glyph="statement-line" className="flex flex-col gap-2 sm:gap-3">
      <m.span
        data-scrub
        style={still ? { opacity: 1, x: 0 } : { opacity, x }}
        className="font-display text-[clamp(44px,8.4vw,128px)] leading-[0.98] font-semibold tracking-[-0.05em] text-ink"
      >
        {text}
      </m.span>
      <m.span
        data-scrub
        style={still ? { opacity: 1, y: 0 } : { opacity: noteOpacity, y: noteY }}
        className="max-w-[44ch] pl-[0.2em] text-[16px] leading-relaxed text-ink-2 sm:text-[19px]"
      >
        {note}
      </m.span>
    </li>
  );
}
