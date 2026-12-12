"use client";

import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import { Fragment, useEffect, useRef, type ReactNode } from "react";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import { clamp01 } from "@/components/glyph/pose";
import { glideTo } from "@/components/motion/SmoothScroll";
import { NativeProof, OfflineProof, SizeProof, SourceProof, type DownloadFacts } from "./proofs";
import { focusAt, localAt, progressOf, rawAt } from "./timeline";

export type Fact = {
  id: "offline" | "native" | "size" | "source";
  headline: string;
  note: string;
};

type Props = { facts: Fact[]; download: DownloadFacts };

/*
 * Why Scalar, four facts with their proof. The section pins and one fact holds the stage at a
 * time: its headline huge on the left with the glass ƒ (drawn by GlyphConductor) standing after
 * its full stop, a plain note under it, and on the right a Liquid Glass card where a small scene
 * proves the claim as the visitor scrolls (the Wi‑Fi goes off and the sum still comes out; the
 * app comes apart into its layers; the real download fills and its hash checks out; the clone
 * command types itself). Between facts the old headline rolls up and away letter by letter, the
 * new one rolls in from below, the card's scene swaps behind a sweep of light, and the ƒ hops
 * from one full stop to the next.
 *
 * Every pose is a pure function of scroll progress. The letters are moved directly (only the
 * two headlines in play), everything else through Motion values; only transform, opacity and
 * small filters change while scrolling.
 */
export function StatementStage({ facts, download }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const n = facts.length;
  const focus = useTransform(p, (v) => focusAt(v, n));
  const raw = useTransform(p, (v) => rawAt(v, n));

  const heads = useRef<(HTMLElement | null)[]>([]);
  const rolled = useRef<number[]>([]);
  const roll = (f: number) => {
    heads.current.forEach((head, i) => {
      if (!head) return;
      const t = Math.max(-1, Math.min(1, f - i));
      const last = rolled.current[i];
      // Off stage on the same side as last time: nothing to move.
      if (last !== undefined && Math.abs(t) >= 1 && last === t) return;
      rolled.current[i] = t;
      rollHeadline(head, t);
    });
  };
  useMotionValueEvent(focus, "change", roll);
  useEffect(() => {
    roll(focus.get());
  }, [focus]);

  const jumpTo = (i: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const distance = section.offsetHeight - window.innerHeight;
    glideTo(top + distance * progressOf(i, n));
  };

  // The paper behind the glass drifts up as the facts go by, so the card always has something
  // moving behind it; a band of light sweeps across the card while its scene changes.
  const paperY = useTransform(raw, (r) => `${(-r * 36).toFixed(1)}px`);
  const sweepX = useTransform(focus, (f) => `${((f - Math.floor(f)) * 260 - 130).toFixed(1)}%`);
  const sweepOpacity = useTransform(focus, (f) => Math.sin(Math.PI * (f - Math.floor(f))));

  return (
    <section
      ref={sectionRef}
      aria-labelledby="statement-title"
      data-glyph-section="statement"
      className="st-scroll st-stage relative"
    >
      <h2 id="statement-title" className="sr-only">
        Why Scalar
      </h2>
      <div className="st-view sticky top-0 h-svh overflow-hidden">
        <m.div aria-hidden="true" className="st-paper" style={{ y: paperY }} />
        <div className="st-grid">
          <div aria-hidden="true" className="st-shell glass">
            <m.span className="st-sweep" style={{ x: sweepX, opacity: sweepOpacity }} />
          </div>
          {facts.map((fact, index) => (
            <FactLayer
              key={fact.id}
              fact={fact}
              index={index}
              focus={focus}
              headRef={(el) => {
                heads.current[index] = el;
              }}
              proof={
                <Proof
                  fact={fact}
                  index={index}
                  raw={raw}
                  download={download}
                  onFocusLink={() => jumpTo(index)}
                />
              }
            />
          ))}
          <ol aria-hidden="true" className="st-steps">
            {facts.map((fact, index) => (
              <Step key={fact.id} index={index} focus={focus} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** A fact's headline, note and proof, shown while it holds the stage. */
function FactLayer({
  fact,
  index,
  focus,
  headRef,
  proof,
}: {
  fact: Fact;
  index: number;
  focus: MotionValue<number>;
  headRef: (el: HTMLElement | null) => void;
  proof: ReactNode;
}) {
  const t = useTransform(focus, (f) => f - index);
  const noteOpacity = useTransform(t, (v) => clamp01(1 - Math.abs(v) * 2.4));
  const noteY = useTransform(t, (v) => `${(-v * 18).toFixed(2)}px`);
  const noteVisibility = useTransform(noteOpacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const proofOpacity = useTransform(t, (v) => clamp01(1 - Math.abs(v) * 2.6));
  const proofY = useTransform(t, (v) => `${(-v * 34).toFixed(2)}px`);
  const proofScale = useTransform(t, (v) => 1 - Math.min(1, Math.abs(v)) * 0.06);
  const proofBlur = useTransform(t, (v) => {
    const b = Math.min(1, Math.abs(v)) * 10;
    return b < 0.05 ? "none" : `blur(${b.toFixed(2)}px)`;
  });
  const pointerEvents = useTransform(t, (v) => (Math.abs(v) < 0.5 ? "auto" : "none"));
  const visibility = useTransform(proofOpacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const headingId = `fact-${fact.id}`;

  return (
    <article
      aria-labelledby={headingId}
      data-later={index > 0 ? "" : undefined}
      className="st-fact"
    >
      <div className="st-copy">
        <h3 ref={headRef} id={headingId} className="st-head">
          <span className="sr-only">{fact.headline}</span>
          <SplitHeadline text={fact.headline} glyph={index === 0} />
        </h3>
        <m.p
          className="st-note"
          style={{ opacity: noteOpacity, y: noteY, visibility: noteVisibility }}
        >
          {fact.note}
        </m.p>
      </div>
      <m.div
        className="st-proof"
        style={{
          opacity: proofOpacity,
          y: proofY,
          scale: proofScale,
          filter: proofBlur,
          pointerEvents,
          visibility,
        }}
      >
        {proof}
      </m.div>
    </article>
  );
}

function Proof({
  fact,
  index,
  raw,
  download,
  onFocusLink,
}: {
  fact: Fact;
  index: number;
  raw: MotionValue<number>;
  download: DownloadFacts;
  onFocusLink: () => void;
}) {
  const u = useTransform(raw, (r) => localAt(r, index));
  return <ProofScene id={fact.id} u={u} download={download} onFocusLink={onFocusLink} />;
}

/** The proof for a fact, on its clock `u`. */
export function ProofScene({
  id,
  u,
  download,
  onFocusLink,
}: {
  id: Fact["id"];
  u: MotionValue<number>;
  download: DownloadFacts;
  onFocusLink?: () => void;
}) {
  switch (id) {
    case "offline":
      return (
        <div aria-hidden="true" className="contents">
          <OfflineProof u={u} />
        </div>
      );
    case "native":
      return (
        <div aria-hidden="true" className="contents">
          <NativeProof u={u} />
        </div>
      );
    case "size":
      return (
        <div aria-hidden="true" className="contents">
          <SizeProof u={u} download={download} />
        </div>
      );
    case "source":
      return <SourceProof u={u} onFocusLink={onFocusLink} />;
  }
}

/** The proof at its end, for the still list. */
export function StillProof({ id, download }: { id: Fact["id"]; download: DownloadFacts }) {
  const u = useMotionValue(1);
  return <ProofScene id={id} u={u} download={download} />;
}

/**
 * The headline as words of letters. Each word clips its letters, so they roll in from below its
 * baseline and out above its cap height. The last word keeps the ƒ's place on its baseline.
 */
function SplitHeadline({ text, glyph }: { text: string; glyph: boolean }) {
  const words = text.split(" ");
  return (
    <span aria-hidden="true">
      {words.map((word, index) => {
        const letters = (
          <span className="st-word">
            {[...word].map((ch, k) => (
              <span key={k} data-ch="" className="st-ch">
                {ch}
              </span>
            ))}
          </span>
        );
        const last = index === words.length - 1;
        return (
          <Fragment key={index}>
            {last ? (
              <span className="whitespace-nowrap">
                {letters}
                {/* Where the ƒ sits, read by GlyphConductor: a glyph-sized space on the baseline. */}
                <span data-glyph="statement-spot" className="statement-spot">
                  {glyph ? (
                    <Image
                      src={glyphImage}
                      alt=""
                      sizes="120px"
                      loading="lazy"
                      className="glyph-still h-full w-auto"
                    />
                  ) : null}
                </span>
              </span>
            ) : (
              letters
            )}
            {last ? null : " "}
          </Fragment>
        );
      })}
    </span>
  );
}

/** Share of a change spent on each half: the old headline leaves, then the new one lands. */
const LEAVE = 0.6;

/**
 * Rolls a headline's letters: −1 waiting below, 0 in place, 1 gone above. The old headline
 * leaves in the first part of a change and the new one lands in the last, both left to right, so
 * the two only share the stage where one's last letters cross the other's first.
 */
function rollHeadline(head: HTMLElement, t: number) {
  const letters = head.querySelectorAll<HTMLElement>("[data-ch]");
  const count = letters.length;
  const spread = 0.9;
  letters.forEach((letter, k) => {
    const q = count > 1 ? k / (count - 1) : 0;
    let y: number;
    let turn: number;
    if (t >= 0) {
      const x = clamp01((t / LEAVE) * (1 + spread) - q * spread);
      const e = x * x;
      y = -e * 112;
      turn = e * 50;
    } else {
      const x = clamp01(((1 + t - (1 - LEAVE)) / LEAVE) * (1 + spread) - q * spread);
      const e = 1 - Math.pow(1 - x, 3);
      y = (1 - e) * 112;
      turn = -(1 - e) * 50;
    }
    // An explicit "none" in place: later headlines wait below in CSS until this first runs.
    letter.style.transform =
      y === 0
        ? "none"
        : `perspective(5em) translate3d(0, ${y.toFixed(2)}%, 0) rotateX(${turn.toFixed(2)}deg)`;
  });
}

function Step({ index, focus }: { index: number; focus: MotionValue<number> }) {
  const fill = useTransform(focus, (f) => clamp01(f - index + 1));
  return (
    <li className="st-step">
      <m.span className="st-step-fill" style={{ scaleX: fill }} />
    </li>
  );
}
