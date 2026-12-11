"use client";

import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image, { type StaticImageData } from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { glideTo } from "@/components/motion/SmoothScroll";
import { clamp01, range } from "@/components/glyph/pose";
import { T, focusAt, progressOf, tiltAt } from "./timeline";
import { Keycap } from "@/components/ui/Keycap";

export type Chapter = {
  id: string;
  name: string;
  text: string;
  details: string[];
  keys?: { label: string; span?: number }[];
  image: StaticImageData;
  alt: string;
  /** Width of the window in the scene, as a fraction of the stage unit --w. */
  width: number;
};

type StageProps = { chapters: Chapter[]; intro: string; glyph: StaticImageData };

/*
 * "What's inside", as one camera move. The section opens on an exploded view of the app: its
 * windows stacked as layers, seen from above, with the glass ƒ (drawn by GlyphConductor) standing
 * on top. Scrolling turns the stack to face the visitor and the camera moves through it, one
 * window per feature, while the copy beside it follows. The ƒ rides the window in front, hopping
 * onto each one as it comes forward. Upcoming windows wait up and to the right, fading into the
 * ground; the one just shown tips toward the visitor and drops away.
 *
 * Every pose is a pure function of scroll progress, so scrolling back replays it exactly. Only
 * transform and opacity change while scrolling (no blur, no custom properties), so the browser
 * composites every frame without repainting the windows. Lengths are in --w (the stage unit, set
 * in CSS from the stage's container size), so the scene keeps its proportions at every size.
 */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Position and turn (in --w and degrees), opacity, and fog: how far the window has faded into
 * the ground while staying opaque.
 */
type Pose = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  o: number;
  fog: number;
};

/** The exploded view: layers stacked along z, lower ones shifted back. */
function stackPose(i: number, n: number): Pose {
  const mid = (n - 1) / 2;
  return {
    x: (i - mid) * 0.035,
    y: (i - mid) * 0.07,
    z: (mid - i) * 0.16,
    rx: 0,
    ry: 0,
    o: 1,
    fog: 0,
  };
}

/** The dive, by distance from focus: ahead (d > 0) or already passed (d < 0). */
function divePose(d: number): Pose {
  if (d >= 0) {
    // Waiting windows stay opaque and sink into the ground's colour, so none shows through another.
    return {
      x: d * 0.34,
      y: -d * 0.1,
      z: -d * 0.8,
      rx: 0,
      ry: -Math.min(d, 2.5) * 8,
      o: clamp01(1 - (d - 1.6) * 1.4),
      fog: Math.min(0.88, d * 0.48),
    };
  }
  // The window just shown tips toward the visitor and drops out of the frame, fading as it goes.
  const e = -d;
  return {
    x: -e * 0.16,
    y: e * 0.95,
    z: e * 0.55,
    rx: -e * 28,
    ry: e * 4,
    o: clamp01(1 - (e - 0.2) * 2.2),
    fog: 0,
  };
}

function layerPose(i: number, n: number, p: number): Pose {
  const t = tiltAt(p);
  const a = stackPose(i, n);
  const b = divePose(i - focusAt(p, n));
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
    rx: lerp(a.rx, b.rx, t),
    ry: lerp(a.ry, b.ry, t),
    o: lerp(a.o, b.o, t),
    fog: lerp(a.fog, b.fog, t),
  };
}

const len = (v: number) => `calc(${r3(v)} * var(--w))`;
const place = (x: number, y: number, z: number) => `translate3d(${len(x)}, ${len(y)}, ${len(z)})`;

/** The world's turn: from above the stack (rotated, smaller) to facing the camera. */
const WORLD = { rx: 57, rz: -34, scale: 0.46, y: 0.07 };

export function InsideStage({ chapters, intro, glyph }: StageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const n = chapters.length;

  // The chapter in focus, or -1 while the stack is still the exploded view.
  const [active, setActive] = useState(-1);
  useMotionValueEvent(p, "change", (v) => {
    const next = tiltAt(v) < 0.5 ? -1 : Math.round(focusAt(v, n));
    setActive((prev) => (prev === next ? prev : next));
  });

  // A slight turn toward the pointer once the stack faces the camera.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltX = useSpring(pointerX, { stiffness: 60, damping: 18, mass: 0.6 });
  const tiltY = useSpring(pointerY, { stiffness: 60, damping: 18, mass: 0.6 });
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - box.left) / box.width - 0.5) * 2);
    pointerY.set(((event.clientY - box.top) / box.height - 0.5) * 2);
  };
  const onPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const world = useTransform([p, tiltX, tiltY], ([v, tx, ty]: number[]) => {
    const t = tiltAt(v!);
    const follow = t * 3.5;
    return [
      `translateY(${len(lerp(WORLD.y, 0, t))})`,
      `rotateX(${r3(lerp(WORLD.rx, 0, t) - ty! * follow)}deg)`,
      `rotateY(${r3(tx! * follow * 1.3)}deg)`,
      `rotateZ(${r3(lerp(WORLD.rz, 0, t))}deg)`,
      `scale(${r3(lerp(WORLD.scale, 1, t))})`,
    ].join(" ");
  });

  // Where the glass ƒ stands on the top layer, turned to face the camera: an empty box the
  // conductor reads to place the live glyph (which steps off onto the first window as the
  // stack turns).
  const top = stackPose(0, n);
  const glyphTransform = useTransform([p, tiltX, tiltY], ([v, tx, ty]: number[]) => {
    const t = tiltAt(v!);
    const follow = t * 3.5;
    return [
      "translate(-50%, -100%)",
      place(top.x, top.y, top.z + 0.01),
      `rotateZ(${r3(-lerp(WORLD.rz, 0, t))}deg)`,
      `rotateY(${r3(-tx! * follow * 1.3)}deg)`,
      `rotateX(${r3(-(lerp(WORLD.rx, 0, t) - ty! * follow))}deg)`,
    ].join(" ");
  });
  const glowOpacity = useTransform(p, (v) => 1 - clamp01(tiltAt(v) * 3));

  const introOpacity = useTransform(p, [...T.introOut], [1, 0]);
  const introY = useTransform(p, [...T.introOut], [0, -28]);
  const railOpacity = useTransform(p, [...T.railIn], [0, 1]);
  // Out of reach (and out of the tab order) until it can be seen.
  const railVisibility = useTransform(railOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const focus = useTransform(p, (v) => focusAt(v, n));

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-title"
      data-glyph-section="inside"
      className="in-scroll in-stage relative"
    >
      <div
        className="in-view sticky top-0 isolate h-svh overflow-hidden"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div aria-hidden="true" className="in-space">
          <div className="in-camera">
            <span data-glyph="in-ruler" className="in-ruler" />
            <m.div className="in-world" style={{ transform: world }}>
              <m.div
                className="in-glow"
                style={{
                  opacity: glowOpacity,
                  transform: `translate(-50%, -50%) ${place(top.x, top.y - 0.05, top.z + 0.004)}`,
                }}
              />
              {chapters.map((chapter, index) => (
                <Layer key={chapter.id} chapter={chapter} index={index} n={n} progress={p} />
              ))}
              <m.div
                data-glyph="in-stand"
                className="in-glyph"
                style={
                  {
                    transform: glyphTransform,
                    "--glyph-ratio": glyph.height / glyph.width,
                  } as unknown as CSSProperties
                }
              />
            </m.div>
          </div>
        </div>

        <div className="in-copy">
          <div className="grid">
            <m.div
              className="col-start-1 row-start-1 self-end lg:self-center"
              style={{ opacity: introOpacity, y: introY }}
            >
              <h2
                id="features-title"
                className="text-[clamp(44px,6vw,84px)] leading-[0.96] font-semibold tracking-[-0.04em] text-ink"
              >
                What’s inside.
              </h2>
              <p className="mt-4 max-w-[40ch] text-[16px] leading-relaxed text-ink-2 sm:mt-6 sm:text-[19px]">
                {intro}
              </p>
            </m.div>
            {chapters.map((chapter, index) => (
              <ChapterCopy
                key={chapter.id}
                chapter={chapter}
                index={index}
                focus={focus}
                progress={p}
                active={active === index}
              />
            ))}
          </div>

          <m.ol
            aria-label="Features"
            style={{ opacity: railOpacity, visibility: railVisibility }}
            className="mt-6 flex w-full max-w-[340px] gap-1.5 sm:mt-9"
          >
            {chapters.map((chapter, index) => (
              <RailStep
                key={chapter.id}
                chapter={chapter}
                index={index}
                focus={focus}
                current={active === index}
                onSelect={() => {
                  const section = sectionRef.current;
                  if (!section) return;
                  const top = section.getBoundingClientRect().top + window.scrollY;
                  const distance = section.offsetHeight - window.innerHeight;
                  glideTo(top + distance * progressOf(index, n));
                }}
              />
            ))}
          </m.ol>
        </div>
      </div>
    </section>
  );
}

function Layer({
  chapter,
  index,
  n,
  progress,
}: {
  chapter: Chapter;
  index: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const transform = useTransform(progress, (v) => {
    const pose = layerPose(index, n, v);
    return `translate(-50%, -50%) ${place(pose.x, pose.y, pose.z)} rotateX(${r3(pose.rx)}deg) rotateY(${r3(pose.ry)}deg)`;
  });
  const opacity = useTransform(progress, (v) => r3(layerPose(index, n, v).o));
  const fog = useTransform(progress, (v) => r3(layerPose(index, n, v).fog));
  const ratio = chapter.image.height / chapter.image.width;
  // The window's corner radius in the screenshot (46 px at 2×), kept at any size.
  const radius = 46 / chapter.image.width;
  return (
    <m.div
      className="in-layer"
      style={
        {
          "--lw": chapter.width,
          "--ratio": ratio,
          "--radius": radius,
          zIndex: n - index,
          transform,
          opacity,
        } as unknown as CSSProperties
      }
    >
      <Image
        src={chapter.image}
        alt=""
        sizes="(min-width: 1024px) 60vw, 90vw"
        draggable={false}
        className="block h-full w-full select-none"
      />
      {/* Depth fog: the ground's colour over the window, so far windows fade without turning
          clear. Its own layer, so only its opacity changes. */}
      <m.span className="in-fog" style={{ opacity: fog }} />
      {/* Where the ƒ stands on this window: the middle of its top edge. */}
      <span data-glyph="in-top" data-index={index} className="in-top" />
    </m.div>
  );
}

function ChapterCopy({
  chapter,
  index,
  focus,
  progress,
  active,
}: {
  chapter: Chapter;
  index: number;
  focus: MotionValue<number>;
  progress: MotionValue<number>;
  active: boolean;
}) {
  const presence = useTransform([focus, progress], ([f, v]: number[]) => {
    const near = clamp01(1 - Math.abs(f! - index) * 3);
    return index === 0 ? Math.min(near, range(v!, T.copyIn)) : near;
  });
  const y = useTransform([focus, progress], ([f, v]: number[]) => {
    const offset = (index - f!) * 36;
    return index === 0 ? offset + (1 - range(v!, T.copyIn)) * 28 : offset;
  });
  return (
    <m.article
      aria-labelledby={`inside-${chapter.id}`}
      style={{ opacity: presence, y }}
      className={`col-start-1 row-start-1 self-end lg:self-center ${active ? "" : "pointer-events-none"}`}
    >
      <ChapterText chapter={chapter} headingId={`inside-${chapter.id}`} />
      <span className="sr-only">{chapter.alt}</span>
    </m.article>
  );
}

/** Name, keys, sentence and details: shared by the scroll scene and the still list. */
export function ChapterText({ chapter, headingId }: { chapter: Chapter; headingId: string }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h3
          id={headingId}
          className="text-[clamp(30px,3.4vw,46px)] leading-[1.04] font-semibold tracking-[-0.035em] text-ink"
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
      <p className="mt-3 max-w-[42ch] text-[15.5px] leading-relaxed text-ink-2 sm:mt-4 sm:text-[18px]">
        {chapter.text}
      </p>
      <ul className="mt-4 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2">
        {chapter.details.map((detail) => (
          <li
            key={detail}
            className="rounded-full px-3 py-1.5 font-system text-[12.5px] font-medium text-ink-2 glass-chip sm:text-[13px]"
          >
            {detail}
          </li>
        ))}
      </ul>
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
        className="group block w-full cursor-pointer py-2.5"
      >
        <span className="sr-only">{chapter.name}</span>
        <span className="relative block h-[3px] overflow-hidden rounded-full bg-line-strong transition-[height] duration-200 ease-glass group-hover:h-[5px]">
          <m.span
            className="absolute inset-0 origin-left rounded-full bg-ink"
            style={{ scaleX: fill }}
          />
        </span>
      </button>
    </li>
  );
}
