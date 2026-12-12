"use client";

import { m, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { Icon } from "@/components/ui/Icon";

export type Fact = {
  text: string;
  note: string;
  specs: { label: string; href?: string }[];
};

/*
 * The facts as a spec sheet: one row each, ruled by hairlines, the fact set huge on the left and
 * its specifics on the right. Each row lights up as it reaches the middle of the screen and stays
 * lit. The glass ƒ (drawn by GlyphConductor) sits after the fact's full stop, standing on its
 * baseline, and hops down to the next row as the visitor reads on.
 */
export function StatementRows({ facts }: { facts: Fact[] }) {
  const reduced = usePrefersReducedMotion();
  return (
    <section
      aria-labelledby="statement-title"
      data-glyph-section="statement"
      className="px-6 py-28 sm:py-40"
    >
      <h2 id="statement-title" className="sr-only">
        Why Scalar
      </h2>
      <ul className="mx-auto max-w-[1180px] border-b border-line">
        {facts.map((fact, index) => (
          <Row key={fact.text} fact={fact} still={reduced} first={index === 0} />
        ))}
      </ul>
    </section>
  );
}

function Row({ fact, still, first }: { fact: Fact; still: boolean; first: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "start 0.5"] });
  // From a dim that still reads (3:1 or better) to full ink.
  // With Reduce Motion every row reads at full ink from the start.
  const opacity = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [0.5, 1]);
  return (
    <li
      ref={ref}
      className="grid gap-x-12 gap-y-5 border-t border-line py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:items-end lg:py-16"
    >
      <m.div data-scrub style={{ opacity }}>
        <p className="font-display text-[clamp(44px,7.4vw,116px)] leading-[0.96] font-semibold tracking-[-0.05em] text-ink">
          {fact.text}
          {/* Where the ƒ sits, read by GlyphConductor: a glyph-sized space on the baseline. */}
          <span aria-hidden="true" data-glyph="statement-spot" className="statement-spot">
            {first ? (
              <Image
                src={glyphImage}
                alt=""
                sizes="120px"
                loading="lazy"
                className="glyph-still h-full w-auto"
              />
            ) : null}
          </span>
        </p>
        <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-ink-2 sm:mt-4 sm:text-[19px]">
          {fact.note}
        </p>
      </m.div>
      <m.ul data-scrub style={{ opacity }} className="flex flex-wrap gap-2 lg:justify-end lg:pb-2">
        {fact.specs.map((spec) => (
          <li key={spec.label}>
            {spec.href ? (
              <a
                href={spec.href}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-system text-[13.5px] font-medium text-ink glass-chip transition-colors hover:text-accent-text"
              >
                {spec.label}
                <Icon name="external" className="size-3.5" />
              </a>
            ) : (
              <span className="inline-flex rounded-full px-3.5 py-2 font-system text-[13.5px] font-medium text-ink-2 glass-chip">
                {spec.label}
              </span>
            )}
          </li>
        ))}
      </m.ul>
    </li>
  );
}
