"use client";

import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Ref } from "react";
import Image from "next/image";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { easeInOut, lerp, range } from "@/components/glyph/pose";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { glideTo } from "@/components/motion/SmoothScroll";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Keycap } from "@/components/ui/Keycap";
import type { QuickPill } from "@/lib/examples";
import { BAR, T, measureHeroLayout, type HeroLayout } from "./timeline";

export type StageExample = {
  input: string;
  interpretedHtml?: string;
  resultHtml: string;
  secondary?: string;
  pills: QuickPill[];
};

type HeroStageProps = {
  downloadHref: string;
  meta: string;
  example: StageExample;
};

/** What Scalar is, in a line, for visitors who arrive without context. */
const DESCRIPTION_LINE =
  "A free, open-source math bar for your Mac. Algebra, calculus and circuits, answered exactly as you type.";

/** Hands the layout to CSS: the paper's origin and the still glyph's size follow it. */
function shareLayout(view: HTMLElement, layout: HeroLayout) {
  view.style.setProperty("--ox", `${layout.hero.x}px`);
  view.style.setProperty("--oy", `${layout.hero.y}px`);
  view.style.setProperty("--gh", `${layout.hero.height}px`);
}

/**
 * The opening of the page. The glass ƒ (drawn by GlyphConductor, which follows this stage's
 * timeline) stands on engineering paper, bending it; scrolling flies it into the Quick Bar while
 * ⌥ Space is pressed, the bar grows out of it, the visitor's scroll types an equation and the
 * answer appears. Then the ƒ leaves the slot to travel the rest of the page. Pressing ⌥ Space on
 * the page jumps to the answer.
 */
export function HeroStage({ downloadHref, meta, example }: HeroStageProps) {
  const reduce = usePrefersReducedMotion();
  if (reduce) return <StillStage downloadHref={downloadHref} meta={meta} example={example} />;
  return <ScrollStage downloadHref={downloadHref} meta={meta} example={example} />;
}

function ScrollStage({ downloadHref, meta, example }: HeroStageProps) {
  const stageRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const unit = useMotionValue(1);
  const frameWidth = useMotionValue(BAR.width);
  const openHeight = useMotionValue(232);

  const { scrollYProgress: p } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const copyOpacity = useTransform(p, [...T.copyOut], [1, 0]);
  const copyY = useTransform(p, [0, 0.12], [0, -70]);
  const keysOpacity = useTransform(
    p,
    [T.keysIn[0], T.keysIn[1], T.keysOut[0], T.keysOut[1]],
    [0, 1, 1, 0],
  );
  const keysY = useTransform(
    p,
    [T.keysIn[0], T.keysIn[1], T.keysOut[0], T.keysOut[1]],
    [24, 0, 0, 30],
  );
  const press = useTransform(p, [...T.press], [0, 1, 0]);
  const dropOpacity = useTransform(p, [...T.drop], [0, 1]);
  const grow = useTransform(p, (v) => easeInOut(range(v, T.grow)));
  const open = useTransform(p, (v) => easeInOut(range(v, T.open)));
  const resultOpacity = useTransform(p, [...T.result], [0, 1]);
  const resultY = useTransform(p, [...T.result], [10, 0]);
  const caption1 = useTransform(p, [...T.caption1], [0, 1, 1, 0]);
  const caption1Y = useTransform(p, [...T.caption1], [16, 0, 0, -16]);
  const caption2 = useTransform(p, [...T.caption2], [0, 1]);
  const caption2Y = useTransform(p, [...T.caption2], [16, 0]);
  // The flat mark holds the slot while the glass is in it.
  const markOpacity = useTransform(p, (v) => (v >= T.swap && v < T.release ? 1 : 0));
  // Out of the render tree while they can't be seen. Opacity 0 alone leaves the bar's blurred
  // glass (backdrop-filter) composited, and some browsers keep a ghost of it over the opening.
  const copyVisibility = useTransform(p, (v) => (v > T.copyOut[1] ? "hidden" : "visible"));
  const barVisibility = useTransform(p, (v) => (v <= T.drop[0] ? "hidden" : "visible"));
  const keysVisibility = useTransform(p, (v) =>
    v <= T.keysIn[0] || v >= T.keysOut[1] ? "hidden" : "visible",
  );
  const caption1Visibility = useTransform(p, (v) =>
    v <= T.caption1[0] || v >= T.caption1[3] ? "hidden" : "visible",
  );
  const caption2Visibility = useTransform(p, (v) => (v <= T.caption2[0] ? "hidden" : "visible"));

  // Bar size in px: a drop the size of the input row that grows into the full bar.
  const barWidth = useTransform([grow, unit, frameWidth], ([g, u, w]: number[]) =>
    lerp(BAR.row * u, w, g),
  );
  const barHeight = useTransform([open, unit, openHeight], ([o, u, h]: number[]) =>
    lerp(BAR.row * u, h, o),
  );
  const barRadius = useTransform([grow, unit], ([g, u]: number[]) =>
    lerp((BAR.row / 2) * u, BAR.radius * u, g),
  );

  // Layout: measure the stage and the bar frame, and the open bar's natural height.
  useLayoutEffect(() => {
    const view = viewRef.current;
    const frame = frameRef.current;
    const content = contentRef.current;
    const caption = captionRef.current;
    if (!view || !frame || !content || !caption) return;
    const update = () => {
      const layout = measureHeroLayout(view, frame, caption);
      shareLayout(view, layout);
      unit.set(layout.bar.u);
      frameWidth.set(layout.bar.width);
      openHeight.set(content.offsetHeight);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(view);
    observer.observe(frame);
    observer.observe(caption);
    return () => observer.disconnect();
  }, [unit, frameWidth, openHeight]);

  // ⌥ Space on the page does what it does on a Mac with Scalar: summons the Quick Bar.
  const summon = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const top = stage.getBoundingClientRect().top + window.scrollY;
    const distance = stage.offsetHeight - window.innerHeight;
    // The demo plays during the glide, so it keeps the time to be watched.
    glideTo(top + distance * 0.82, { duration: 1.4 });
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!event.altKey || event.code !== "Space" || event.metaKey || event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      event.preventDefault();
      summon();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [summon]);

  return (
    <section
      ref={stageRef}
      aria-label="Scalar"
      data-glyph-section="hero"
      className="hero-stage relative"
    >
      <div
        ref={viewRef}
        data-glyph="hero-view"
        className="hero-view sticky top-0 h-svh overflow-hidden"
      >
        {/* The paper. The glass bends a copy of it drawn in its own scene (glass-scene.ts). */}
        <m.div
          aria-hidden="true"
          style={{ opacity: copyOpacity, visibility: copyVisibility }}
          className="hero-paper"
        />
        {/* Without JavaScript the glass's render stands in, with the same orange light. Lazy,
            so it never loads while the live glass is on the page. */}
        <div aria-hidden="true" className="hero-still-glyph hero-still-glyph--standby">
          <Image src={glyphImage} alt="" sizes="40vh" loading="lazy" className="h-full w-auto" />
        </div>
        <m.div
          style={{ opacity: copyOpacity, y: copyY, visibility: copyVisibility }}
          className="absolute inset-0"
        >
          <Opening ref={captionRef} downloadHref={downloadHref} meta={meta} onTry={summon} />
        </m.div>

        {/* Captions for the demo. */}
        <div className="absolute inset-x-0 top-[calc(38svh-clamp(72px,11svh,120px))] px-6 text-center">
          <m.p
            style={{ opacity: caption1, y: caption1Y, visibility: caption1Visibility }}
            className="absolute inset-x-0 font-display text-[clamp(28px,4vw,52px)] leading-none font-semibold tracking-[-0.035em] text-ink"
          >
            ⌥ Space, from any app.
          </m.p>
          <m.p
            style={{ opacity: caption2, y: caption2Y, visibility: caption2Visibility }}
            className="absolute inset-x-0 font-display text-[clamp(28px,4vw,52px)] leading-none font-semibold tracking-[-0.035em] text-ink"
          >
            The answer, as you type.
          </m.p>
        </div>

        {/* The Quick Bar, at its real size. */}
        <div
          ref={frameRef}
          data-glyph="hero-bar"
          className="qb-frame absolute top-[38svh] left-1/2 w-[min(600px,calc(100vw-32px))] -translate-x-1/2"
        >
          <m.div className="qb relative" aria-hidden="true" style={{ visibility: barVisibility }}>
            <m.div
              style={{
                width: barWidth,
                height: barHeight,
                borderRadius: barRadius,
                opacity: dropOpacity,
              }}
              className="glass absolute top-0 left-0"
            />
            <m.div
              style={{
                width: barWidth,
                height: barHeight,
                borderRadius: barRadius,
                opacity: dropOpacity,
              }}
              className="relative overflow-hidden"
            >
              <div ref={contentRef} className="w-[calc(600*var(--u))]">
                <div className="flex h-62 items-center gap-12 px-20">
                  <m.span
                    style={{ opacity: markOpacity }}
                    className="grid size-24 shrink-0 place-items-center"
                  >
                    <ScalarMark size={20} weight={1.15} tone="molten" className="size-20" />
                  </m.span>
                  <TypedInput progress={p} input={example.input} />
                </div>
                <m.div style={{ opacity: resultOpacity, y: resultY }}>
                  <div className="mx-20 h-px bg-line" />
                  <div className="flex flex-col justify-center gap-8 px-20 py-16">
                    {example.interpretedHtml ? (
                      <div
                        className="text-[calc(12.5*var(--u))] text-ink-2"
                        dangerouslySetInnerHTML={{ __html: example.interpretedHtml }}
                      />
                    ) : null}
                    <div
                      className="flex min-h-38 items-center py-2 text-[calc(24*var(--u))] text-ink"
                      dangerouslySetInnerHTML={{ __html: example.resultHtml }}
                    />
                    {example.secondary ? (
                      <p className="text-[calc(13.5*var(--u))] text-ink-2 tabular-nums">
                        {example.secondary}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-8 px-20 pb-16">
                    {example.pills.map((pill) => (
                      <span
                        key={pill.title}
                        className="flex h-28 items-center gap-5 rounded-full px-12 text-[calc(11.5*var(--u))] font-medium text-ink glass-chip"
                      >
                        <Icon name={pill.icon} className="size-13 text-accent-text" />
                        {pill.title}
                        {pill.shortcut ? (
                          <span className="text-[calc(10.5*var(--u))] text-ink-3">
                            ⌘{pill.shortcut}
                          </span>
                        ) : null}
                      </span>
                    ))}
                    <span className="ml-auto flex items-center gap-8">
                      <span className="flex h-28 items-center rounded-full font-mono text-[calc(10.5*var(--u))] font-semibold text-ink-2 glass-chip">
                        <span className="px-9">RAD</span>
                        <span className="h-12 w-px bg-line" />
                        <span className="px-9">j</span>
                      </span>
                    </span>
                  </div>
                </m.div>
              </div>
            </m.div>
          </m.div>
          <p className="sr-only">
            Quick Bar demo. Input: {example.input}. The result appears as you type.
          </p>
        </div>

        <m.div
          aria-hidden="true"
          style={
            {
              opacity: keysOpacity,
              y: keysY,
              visibility: keysVisibility,
              "--press": press,
            } as never
          }
          className="absolute top-[calc(38svh+clamp(96px,14svh,140px))] left-1/2 flex -translate-x-1/2 items-center gap-3"
        >
          <Keycap size={20} span={1.2}>
            ⌥
          </Keycap>
          <Keycap size={20} span={4.4}>
            Space
          </Keycap>
        </m.div>
      </div>
    </section>
  );
}

/**
 * The input line, typed by the visitor's scroll. It owns the typed length, so a new letter
 * re-renders this line alone and not the whole stage around it.
 */
function TypedInput({ progress, input }: { progress: MotionValue<number>; input: string }) {
  const [typed, setTyped] = useState(0);
  useMotionValueEvent(progress, "change", (v) => {
    const next = Math.round(range(v, T.type) * input.length);
    setTyped((prev) => (prev === next ? prev : next));
  });
  const hasInput = typed > 0;
  return (
    <>
      <span className="flex min-w-0 flex-1 items-center text-[calc(22*var(--u))] leading-none whitespace-pre text-ink tabular-nums">
        {hasInput ? (
          <>
            <span className="truncate">{input.slice(0, typed)}</span>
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
    </>
  );
}

/** A steady caret in the brand's molten orange. */
function Caret() {
  return <span className="mx-1 h-26 w-[2px] shrink-0 rounded-full bg-orange" />;
}

type OpeningProps = {
  downloadHref: string;
  meta: string;
  /** Jumps to the Quick Bar demo; without one the button is left out. */
  onTry?: () => void;
  ref?: Ref<HTMLDivElement>;
};

/**
 * The caption row under the glyph, on the page's 1180px grid: the promise on the left, what Scalar
 * is and how to get it on the right.
 */
function Opening({ downloadHref, meta, onTry, ref }: OpeningProps) {
  return (
    <div
      ref={ref}
      data-glyph="hero-caption"
      className="absolute inset-x-0 bottom-[max(28px,5svh)] mx-auto grid max-w-[1180px] items-end gap-x-12 gap-y-6 px-6 lg:grid-cols-[minmax(0,1fr)_28rem] xl:grid-cols-[1.2fr_1fr] xl:gap-x-16"
    >
      <h1 className="font-display text-[clamp(40px,5.2vw,80px)] leading-[0.95] font-semibold tracking-[-0.042em] text-ink">
        <span className="sr-only">Scalar. </span>
        <span className="block">Math, one</span>
        <span className="block">keystroke away.</span>
      </h1>
      <div className="lg:pb-2">
        <p className="max-w-[44ch] text-[clamp(15px,1.15vw,17px)] leading-snug text-pretty text-ink-2">
          {DESCRIPTION_LINE}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <ButtonLink href={downloadHref} size="large">
            <Icon name="download" size={18} strokeWidth={2} />
            Download for Mac
          </ButtonLink>
          {onTry ? (
            <button
              type="button"
              onClick={onTry}
              data-needs-js=""
              className="quiet-button glass relative inline-flex h-[52px] items-center gap-3 rounded-full px-6 text-[15px] font-medium text-ink sm:px-5"
            >
              Try it
              <span aria-hidden="true" className="hidden items-center gap-1 sm:flex">
                <Keycap size={11} span={1.1}>
                  ⌥
                </Keycap>
                <Keycap size={11} span={3.4}>
                  Space
                </Keycap>
              </span>
              <span className="sr-only">(Option Space)</span>
            </button>
          ) : null}
        </div>
        <p className="mt-3 text-[13px] text-ink-2">{meta}</p>
      </div>
    </div>
  );
}

/** Reduce Motion: the same opening and the finished Quick Bar, without pinning or scrubbing. */
function StillStage({ downloadHref, meta, example }: HeroStageProps) {
  return (
    <section aria-label="Scalar" className="relative isolate">
      <div className="hero-view relative h-svh min-h-[640px] overflow-hidden">
        <div aria-hidden="true" className="hero-paper" />
        <div aria-hidden="true" className="hero-still-glyph">
          <Image src={glyphImage} alt="" sizes="40vh" preload className="h-full w-auto" />
        </div>
        <Opening downloadHref={downloadHref} meta={meta} />
      </div>
      <div className="px-6 pt-24 pb-24 text-center">
        <p className="font-display text-[clamp(28px,4vw,52px)] leading-none font-semibold tracking-[-0.035em] text-ink">
          The answer, as you type.
        </p>
        <div className="qb-frame mx-auto mt-10 w-[min(600px,100%)] text-left">
          <StaticBar example={example} />
        </div>
      </div>
    </section>
  );
}

function StaticBar({ example }: { example: StageExample }) {
  return (
    <div className="qb glass overflow-hidden rounded-[calc(24*var(--u))]">
      <div className="flex h-62 items-center gap-12 px-20">
        <ScalarMark size={20} weight={1.15} tone="molten" className="size-20 shrink-0" />
        <span className="flex-1 truncate text-[calc(22*var(--u))] text-ink">{example.input}</span>
      </div>
      <div className="mx-20 h-px bg-line" />
      <div className="flex flex-col gap-8 px-20 py-16">
        {example.interpretedHtml ? (
          <div
            className="text-[calc(12.5*var(--u))] text-ink-2"
            dangerouslySetInnerHTML={{ __html: example.interpretedHtml }}
          />
        ) : null}
        <div
          className="py-2 text-[calc(24*var(--u))] text-ink"
          dangerouslySetInnerHTML={{ __html: example.resultHtml }}
        />
        {example.secondary ? (
          <p className="text-[calc(13.5*var(--u))] text-ink-2">{example.secondary}</p>
        ) : null}
      </div>
    </div>
  );
}
