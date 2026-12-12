"use client";

import { m, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { glideTo } from "@/components/motion/SmoothScroll";
import { Dock } from "./Dock";
import { CaptionText, Pins, type Chapter } from "./parts";
import { captionAt, focusAt, panePose, progressOf } from "./timeline";

type StageProps = { chapters: Chapter[]; title: string; intro: string };

/*
 * "What's inside", as a flight through panes of glass. The section pins. First a frosted pane
 * with the title stands in front of the visitor, the app's real windows waiting in a stack behind
 * it, blurred by the glass and by their depth. Scrolling flies the pane past the camera and brings
 * the first window forward until it is sharp; callouts land on the features it shows, and its
 * caption sits beside it. Each further stretch of scroll flies that window past and brings the next
 * one forward. The glass ƒ (drawn by GlyphConductor) stands on the top edge of the pane in focus,
 * and a Liquid Glass dock at the bottom tracks the flight with a lens that stretches from one
 * name to the next; each name jumps to its window.
 *
 * Poses are pure functions of scroll progress, so scrolling back replays them exactly. While
 * scrolling only transform, opacity and the windows' depth-of-field filter change; panes that have
 * faded leave the render tree. The callouts land with a CSS transition, once per window.
 */
export function InsideStage({ chapters, title, intro }: StageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const n = chapters.length;
  const focus = useTransform(p, (v) => focusAt(v, n));

  // The window at rest in focus, or null while flying between two.
  const [active, setActive] = useState<number | null>(null);
  useMotionValueEvent(focus, "change", (f) => {
    const nearest = Math.round(f);
    const next = Math.abs(f - nearest) < 0.06 && nearest >= 0 ? nearest : null;
    setActive((prev) => (prev === next ? prev : next));
  });
  // The dock's current name: the window nearest focus.
  const [current, setCurrent] = useState(0);
  useMotionValueEvent(focus, "change", (f) => {
    const next = Math.min(n - 1, Math.max(0, Math.round(f)));
    setCurrent((prev) => (prev === next ? prev : next));
  });

  const jumpTo = (k: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const distance = section.offsetHeight - window.innerHeight;
    glideTo(top + distance * progressOf(k, n));
  };

  const paperScale = useTransform(focus, (f) => 1 + (f + 1) * 0.05);

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-title"
      data-glyph-section="inside"
      className="in-scroll in-stage relative"
    >
      <div className="in-view sticky top-0 h-svh overflow-hidden">
        <m.div aria-hidden="true" className="in-paper" style={{ scale: paperScale }} />
        <div className="in-space">
          {chapters.map((chapter, index) => (
            <Window
              key={chapter.id}
              chapter={chapter}
              index={index}
              count={n}
              focus={focus}
              active={active === index}
            />
          ))}
          <TitlePane title={title} intro={intro} count={n} focus={focus} />
        </div>
        <Dock chapters={chapters} focus={focus} current={current} onSelect={jumpTo} />
      </div>
    </section>
  );
}

/** Transform, opacity and visibility of a pane at distance `index − focus`. */
function usePane(index: number, focus: MotionValue<number>) {
  const transform = useTransform(focus, (f) => {
    const pose = panePose(index - f);
    return `translate(-50%, -50%) translate3d(0, ${(pose.y * 100).toFixed(2)}cqh, 0) scale(${pose.scale.toFixed(4)})`;
  });
  const opacity = useTransform(focus, (f) => panePose(index - f).opacity);
  // Out of the render tree once it has faded, so only the panes on screen are composited.
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  return { transform, opacity, visibility };
}

/** The frosted pane in front: the section's title, with the windows waiting behind it. */
function TitlePane({
  title,
  intro,
  count,
  focus,
}: {
  title: string;
  intro: string;
  count: number;
  focus: MotionValue<number>;
}) {
  const pane = usePane(-1, focus);
  return (
    <m.div
      className="in-slab glass"
      style={{ ...pane, zIndex: count + 2 } as unknown as CSSProperties}
    >
      <h2
        id="features-title"
        className="text-[clamp(46px,7cqw,104px)] leading-[0.94] font-semibold tracking-[-0.045em] text-ink"
      >
        {title}
      </h2>
      <p className="mx-auto mt-5 max-w-[40ch] text-[16px] leading-relaxed text-ink-2 sm:text-[18px]">
        {intro}
      </p>
      {/* Where the ƒ stands while the title is in front. */}
      <span data-glyph="in-top" data-index={-1} className="in-top" />
    </m.div>
  );
}

/** One of the app's windows, at its own proportions, with its callouts and caption. */
function Window({
  chapter,
  index,
  count,
  focus,
  active,
}: {
  chapter: Chapter;
  index: number;
  count: number;
  focus: MotionValue<number>;
  active: boolean;
}) {
  const pane = usePane(index, focus);
  // Depth of field: sharp in focus, softer and darker the further back it waits.
  const filter = useTransform(focus, (f) => {
    const pose = panePose(index - f);
    if (pose.blur < 0.1 && pose.brightness > 0.995) return "none";
    return `blur(${pose.blur.toFixed(2)}px) brightness(${pose.brightness.toFixed(3)})`;
  });
  const captionOpacity = useTransform(focus, (f) => captionAt(index - f));
  // The caption drifts a little against its window, so the two read as separate layers.
  const captionShift = useTransform(focus, (f) => `${((index - f) * 48).toFixed(1)}px`);
  const headingId = `inside-${chapter.id}`;

  return (
    <m.article
      aria-labelledby={headingId}
      data-active={active ? "" : undefined}
      className="in-window"
      style={
        {
          "--lw": chapter.width,
          "--ratio": chapter.image.height / chapter.image.width,
          // The window's corner radius in the screenshot (46 px at 2×), kept at any size.
          "--radius": 46 / chapter.image.width,
          zIndex: count - index,
          ...pane,
        } as unknown as CSSProperties
      }
    >
      <m.div className="in-frame" style={{ filter }}>
        <Image
          src={chapter.image}
          alt=""
          sizes="(min-width: 1024px) 66vw, 92vw"
          draggable={false}
          loading={index === 0 ? "eager" : "lazy"}
          className="block h-full w-full select-none"
        />
      </m.div>
      <Pins pins={chapter.pins} />
      {/* Where the ƒ stands on this window: on its top edge, toward the right. */}
      <span data-glyph="in-top" data-index={index} className="in-top" />
      <m.div className="in-caption glass" style={{ opacity: captionOpacity, x: captionShift }}>
        <CaptionText chapter={chapter} headingId={headingId} />
      </m.div>
    </m.article>
  );
}
