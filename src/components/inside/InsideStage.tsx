"use client";

import { m, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import Image, { type StaticImageData } from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { clamp01 } from "@/components/glyph/pose";
import { glideTo } from "@/components/motion/SmoothScroll";
import { Keycap } from "@/components/ui/Keycap";
import { chapterProgress, focusAt, progressOf, windowPose } from "./timeline";

export type Chapter = {
  id: string;
  name: string;
  text: string;
  details: string[];
  keys?: { label: string; span?: number }[];
  image: StaticImageData;
  alt: string;
  /** Width of the window on the table, as a share of the widest (the Workbench). */
  width: number;
};

type StageProps = { chapters: Chapter[]; intro: string };

/*
 * "What's inside", as a table of contents you scroll through. The section pins: on the left its
 * title and the five chapters, the one in focus open with its sentence and details; on the right
 * a drafting table (the hero's engineering paper, sunk into the page) with that chapter's real
 * window on it. Scrolling lifts the window away as the next rises into its place, and the glass ƒ
 * (drawn by GlyphConductor) hops from the top edge of one window to the next. Each chapter name
 * jumps to its window.
 *
 * Window poses are pure functions of scroll progress, so scrolling back replays them exactly, and
 * only transform and opacity change while scrolling. The open chapter changes with a CSS
 * transition, once per chapter, not per frame.
 */
export function InsideStage({ chapters, intro }: StageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const n = chapters.length;
  const focus = useTransform(p, (v) => focusAt(v, n));
  const steady = useTransform(p, (v) => chapterProgress(v, n));

  const [active, setActive] = useState(0);
  useMotionValueEvent(focus, "change", (f) => {
    const next = Math.round(f);
    setActive((prev) => (prev === next ? prev : next));
  });

  const jumpTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const distance = section.offsetHeight - window.innerHeight;
    glideTo(top + distance * progressOf(index, n));
  };

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-title"
      data-glyph-section="inside"
      className="in-scroll in-stage relative"
    >
      <div className="in-view sticky top-0 h-svh overflow-hidden">
        <div className="in-grid">
          <div className="in-index">
            <h2
              id="features-title"
              className="text-[clamp(40px,4.6vw,68px)] leading-[0.96] font-semibold tracking-[-0.04em] text-ink"
            >
              What’s inside.
            </h2>
            <p className="in-intro mt-4 max-w-[44ch] text-[15.5px] leading-relaxed text-ink-2 lg:mt-5 lg:text-[17px]">
              {intro}
            </p>

            {/* Wide screens: every chapter, the one in focus open. */}
            <ol className="mt-8 hidden flex-col lg:mt-10 lg:flex">
              {chapters.map((chapter, index) => (
                <IndexItem
                  key={chapter.id}
                  chapter={chapter}
                  index={index}
                  progress={steady}
                  open={active === index}
                  onSelect={() => jumpTo(index)}
                />
              ))}
            </ol>
          </div>

          <div data-glyph="in-well" className="in-well">
            <div aria-hidden="true" className="in-paper" />
            {chapters.map((chapter, index) => (
              <Window key={chapter.id} chapter={chapter} index={index} focus={focus} />
            ))}
          </div>

          {/* Narrow screens: the chapter in focus under the table, and a rail to move between. */}
          <div className="in-mobile lg:hidden">
            <div className="grid">
              {chapters.map((chapter, index) => (
                <article
                  key={chapter.id}
                  aria-labelledby={`inside-m-${chapter.id}`}
                  data-open={active === index ? "" : undefined}
                  className="in-mobile-copy col-start-1 row-start-1"
                >
                  <ChapterText chapter={chapter} headingId={`inside-m-${chapter.id}`} />
                </article>
              ))}
            </div>
            <ol aria-label="Features" className="mt-5 flex w-full max-w-[320px] gap-1.5">
              {chapters.map((chapter, index) => (
                <RailStep
                  key={chapter.id}
                  chapter={chapter}
                  index={index}
                  focus={focus}
                  current={active === index}
                  onSelect={() => jumpTo(index)}
                />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One window on the table, at its own size, rising into place and lifting away. */
function Window({
  chapter,
  index,
  focus,
}: {
  chapter: Chapter;
  index: number;
  focus: MotionValue<number>;
}) {
  const transform = useTransform(focus, (f) => {
    const pose = windowPose(index - f);
    return `translate(-50%, -50%) translate3d(0, ${(pose.y * 100).toFixed(2)}cqh, 0) scale(${pose.scale.toFixed(4)})`;
  });
  const opacity = useTransform(focus, (f) => windowPose(index - f).opacity);
  // Out of the render tree once it has faded, so only the windows on screen are composited.
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const ratio = chapter.image.height / chapter.image.width;
  return (
    <m.div
      aria-hidden="true"
      className="in-window"
      style={
        {
          "--lw": chapter.width,
          "--ratio": ratio,
          // The window's corner radius in the screenshot (46 px at 2×), kept at any size.
          "--radius": 46 / chapter.image.width,
          zIndex: index + 1,
          transform,
          opacity,
          visibility,
        } as unknown as CSSProperties
      }
    >
      <Image
        src={chapter.image}
        alt=""
        sizes="(min-width: 1024px) 50vw, 90vw"
        draggable={false}
        loading={index === 0 ? "eager" : "lazy"}
        className="block h-full w-full select-none"
      />
      {/* Where the ƒ stands on this window: on its top edge, toward the right. */}
      <span data-glyph="in-top" data-index={index} className="in-top" />
    </m.div>
  );
}

/** A chapter in the index: its name (a button that jumps to it) and, when open, its story. */
function IndexItem({
  chapter,
  index,
  progress,
  open,
  onSelect,
}: {
  chapter: Chapter;
  index: number;
  progress: MotionValue<number>;
  open: boolean;
  onSelect: () => void;
}) {
  // The stroke beside each chapter fills as the visitor scrolls through it.
  const fill = useTransform(progress, (u) => clamp01(u - index + 0.5));
  const panelId = `inside-panel-${chapter.id}`;
  return (
    <li data-open={open ? "" : undefined} className="in-item">
      <span aria-hidden="true" className="in-item-rail">
        <m.span className="in-item-fill" style={{ scaleY: fill }} />
      </span>
      <h3 className="m-0">
        <button
          type="button"
          onClick={onSelect}
          aria-expanded={open}
          aria-controls={panelId}
          className="in-item-name"
        >
          {chapter.name}
          {chapter.keys ? (
            <span aria-hidden="true" className="in-item-keys">
              {chapter.keys.map((key) => (
                <Keycap key={key.label} size={11} span={key.span}>
                  {key.label}
                </Keycap>
              ))}
            </span>
          ) : null}
        </button>
      </h3>
      <div id={panelId} className="in-item-panel">
        <div className="min-h-0">
          <p className="pt-2 pb-1 text-[16px] leading-relaxed text-ink-2">{chapter.text}</p>
          <Details details={chapter.details} />
          <span className="sr-only">{chapter.alt}</span>
        </div>
      </div>
    </li>
  );
}

function Details({ details }: { details: string[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5 pb-2">
      {details.map((detail) => (
        <li
          key={detail}
          className="rounded-full px-3 py-1.5 font-system text-[12.5px] font-medium text-ink-2 glass-chip"
        >
          {detail}
        </li>
      ))}
    </ul>
  );
}

/** Name, keys, sentence and details: the narrow layout and the still list. */
export function ChapterText({ chapter, headingId }: { chapter: Chapter; headingId: string }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3
          id={headingId}
          className="text-[clamp(26px,3.4vw,46px)] leading-[1.04] font-semibold tracking-[-0.035em] text-ink"
        >
          {chapter.name}
        </h3>
        {chapter.keys ? (
          <span aria-hidden="true" className="flex gap-1.5">
            {chapter.keys.map((key) => (
              <Keycap key={key.label} size={12} span={key.span}>
                {key.label}
              </Keycap>
            ))}
          </span>
        ) : null}
      </div>
      <p className="mt-2 max-w-[44ch] text-[15.5px] leading-relaxed text-ink-2 sm:mt-4 sm:text-[18px]">
        {chapter.text}
      </p>
      <Details details={chapter.details} />
      <span className="sr-only">{chapter.alt}</span>
    </>
  );
}

function RailStep({
  chapter,
  index,
  focus,
  current,
  onSelect,
}: {
  chapter: Chapter;
  index: number;
  focus: MotionValue<number>;
  current: boolean;
  onSelect: () => void;
}) {
  const fill = useTransform(focus, (f) => clamp01(f - index + 1));
  return (
    <li className="flex-1">
      <button
        type="button"
        onClick={onSelect}
        aria-current={current ? "step" : undefined}
        className="block w-full cursor-pointer py-2.5"
      >
        <span className="sr-only">{chapter.name}</span>
        <span className="relative block h-[3px] overflow-hidden rounded-full bg-line-strong">
          <m.span
            className="absolute inset-0 origin-left rounded-full bg-ink"
            style={{ scaleX: fill }}
          />
        </span>
      </button>
    </li>
  );
}
