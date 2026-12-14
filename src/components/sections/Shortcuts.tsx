"use client";

import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { Keycap } from "@/components/ui/Keycap";
import { litAt, pressAt } from "./shortcuts-timeline";

/* README "Keyboard Shortcuts": the ones a first-time user reaches for. */
const KEYS: { keys: { label: string; span?: number }[]; action: string }[] = [
  { keys: [{ label: "⌥" }, { label: "Space", span: 2.6 }], action: "Open from any app" },
  { keys: [{ label: "⌘" }, { label: "↩" }], action: "Workbench" },
  { keys: [{ label: "⌘" }, { label: "1–3", span: 1.3 }], action: "Run an action" },
  { keys: [{ label: "⌘" }, { label: "⇧" }, { label: "C" }], action: "Copy as LaTeX" },
];

/**
 * The ƒ (drawn by GlyphConductor) hops from one combination to the next and presses it; each
 * action lights up as its keys go down. With Reduce Motion the keys sit still and every action
 * reads at once.
 */
export function Shortcuts() {
  const reduced = usePrefersReducedMotion();
  return reduced ? <StillShortcuts /> : <ScrollShortcuts />;
}

function ScrollShortcuts() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  return (
    <section
      ref={sectionRef}
      aria-labelledby="keys-title"
      data-glyph-section="shortcuts"
      className="keys-stage relative"
    >
      <div className="keys-view sticky top-0 flex h-svh flex-col items-center justify-center px-6 pt-[76px] sm:pt-0">
        <Board progress={scrollYProgress} />
      </div>
    </section>
  );
}

function StillShortcuts() {
  return (
    <section aria-labelledby="keys-title" className="px-6 pb-28 sm:pb-40">
      <Board />
    </section>
  );
}

function Board({ progress }: { progress?: MotionValue<number> }) {
  return (
    <>
      <h2
        id="keys-title"
        className="text-center text-[clamp(34px,4.4vw,60px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink"
      >
        Hands stay on the keys.
      </h2>
      <p className="mx-auto mt-4 max-w-[44ch] text-center text-[16px] leading-relaxed text-ink-2 sm:text-[18px]">
        Every part of Scalar is a keystroke away, from opening the bar to copying the answer as
        LaTeX.
      </p>
      <ul className="mx-auto mt-16 grid w-full max-w-[1040px] grid-cols-2 gap-x-6 gap-y-16 sm:mt-32 sm:gap-y-24 lg:grid-cols-4 lg:gap-x-10">
        {KEYS.map((item, index) => (
          <Combo key={item.action} item={item} index={index} progress={progress} />
        ))}
      </ul>
    </>
  );
}

function Combo({
  item,
  index,
  progress,
}: {
  item: (typeof KEYS)[number];
  index: number;
  progress?: MotionValue<number>;
}) {
  const fallback = useTransform(() => 0);
  const source = progress ?? fallback;
  const press = useTransform(source, (v) => (progress ? pressAt(index, v) : 0));
  // Unlit labels stay readable: 60% of ink is about 4.9:1 on porcelain.
  const lit = useTransform(source, (v) => (progress ? 0.6 + 0.4 * litAt(index, v) : 1));
  return (
    <li className="flex flex-col items-center gap-5">
      <m.span data-glyph="sc-keys" className="flex gap-2" style={{ "--press": press } as never}>
        {item.keys.map((key) => (
          <Keycap key={key.label} size={18} span={key.span}>
            {key.label}
          </Keycap>
        ))}
      </m.span>
      <m.span data-scrub style={{ opacity: lit }} className="text-[15px] text-ink sm:text-[16px]">
        {item.action}
      </m.span>
    </li>
  );
}
