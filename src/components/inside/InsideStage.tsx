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
 * windows stacked as layers, seen from above, with the glass ƒ standing on top. Scrolling turns
 * the stack to face the visitor and the camera dives through it, one window per feature, while
 * the copy beside it follows. Upcoming windows wait up and to the right, fading into the ground;
 * the one just shown passes the camera and falls away.
 *
 * Every pose is a pure function of scroll progress, so scrolling back replays it exactly.
 * Lengths are in --w (the stage unit, set in CSS from the stage's container size), so the
 * scene keeps its proportions at every size.
 */

/* Choreography, as fractions of the section's scroll distance. */
const T = {
  introOut: [0.07, 0.14],
  tilt: [0.05, 0.22],
  copyIn: [0.16, 0.23],
  railIn: [0.18, 0.24],
  chapters: [0.24, 0.97],
} as const;
/** Share of each chapter-to-chapter span spent holding still at either end. */
const HOLD = 0.22;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const range = (p: number, [a, b]: readonly [number, number]) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Which window is in focus: integers hold, fractions are the camera between two windows. */
function focusAt(p: number, n: number) {
  if (n < 2) return 0;
  const u = range(p, T.chapters) * (n - 1);
  const i = Math.min(n - 2, Math.floor(u));
  return i + easeInOut(clamp01((u - i - HOLD) / (1 - 2 * HOLD)));
}

/** The scroll progress at which chapter `i` is in focus and still. */
function progressOf(i: number, n: number) {
  if (n < 2) return T.chapters[0];
  const [a, b] = T.chapters;
  const span = (b - a) / (n - 1);
  return a + span * i + (i === 0 ? 0 : span * HOLD * 0.5);
}

/** How far the stack has turned from the exploded view (0) to facing the camera (1). */
const tiltAt = (p: number) => easeInOut(range(p, T.tilt));

/**
 * Position and turn (in --w and degrees), opacity, blur in px, and fog: how far the window has
 * faded into the ground while staying opaque.
 */
type Pose = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  o: number;
  blur: number;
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
    blur: 0,
    fog: 0,
  };
}

/** The dive, by distance from focus: ahead (d > 0) or already passed (d < 0). */
function divePose(d: number): Pose {
  if (d >= 0) {
    // Waiting windows stay opaque and sink into the ground's colour, so none shows through another.
    return {
      x: d * 0.42,
      y: -d * 0.11,
      z: -d * 0.95,
      rx: 0,
      ry: -Math.min(d, 2.5) * 9,
      o: clamp01(1 - (d - 1.5) * 1.6),
      blur: 0,
      fog: Math.min(0.9, d * 0.5),
    };
  }
  // The window just shown passes under the camera: it stays solid, tips toward the visitor and
  // drops out of the frame, fading only once it is mostly gone.
  const e = -d;
  return {
    x: -e * 0.22,
    y: e * 1.05,
    z: e * 0.8,
    rx: -e * 34,
    ry: e * 5,
    o: clamp01(1 - (e - 0.28) * 3.6),
    blur: e * 8,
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
    blur: lerp(a.blur, b.blur, t),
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

  // The glass ƒ stands on the top layer, turned to face the camera, and lifts away as the dive starts.
  const top = stackPose(0, n);
  const glyphTransform = useTransform([p, tiltX, tiltY], ([v, tx, ty]: number[]) => {
    const t = tiltAt(v!);
    const follow = t * 3.5;
    const lift = easeInOut(clamp01(t * 1.6));
    return [
      "translate(-50%, -100%)",
      place(top.x, top.y - lift * 0.1, top.z + 0.01 + lift * 0.7),
      `rotateZ(${r3(-lerp(WORLD.rz, 0, t))}deg)`,
      `rotateY(${r3(-tx! * follow * 1.3)}deg)`,
      `rotateX(${r3(-(lerp(WORLD.rx, 0, t) - ty! * follow))}deg)`,
    ].join(" ");
  });
  const glyphOpacity = useTransform(p, (v) => 1 - clamp01(tiltAt(v) * 2.2));
  const glowOpacity = useTransform(p, (v) => 1 - clamp01(tiltAt(v) * 3));

  const introOpacity = useTransform(p, [...T.introOut], [1, 0]);
  const introY = useTransform(p, [...T.introOut], [0, -28]);
  const introBlur = useTransform(p, [...T.introOut], ["blur(0px)", "blur(8px)"]);
  const railOpacity = useTransform(p, [...T.railIn], [0, 1]);
  // Out of reach (and out of the tab order) until it can be seen.
  const railVisibility = useTransform(railOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const focus = useTransform(p, (v) => focusAt(v, n));

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-title"
      className="in-scroll in-stage relative"
    >
      <div
        className="in-view sticky top-0 isolate h-svh overflow-hidden"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div aria-hidden="true" className="in-space">
          <div className="in-camera">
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
                className="in-glyph"
                style={{ opacity: glyphOpacity, transform: glyphTransform }}
              >
                <Image
                  src={glyph}
                  alt=""
                  sizes="(min-width: 1024px) 220px, 34vw"
                  draggable={false}
                  className="h-auto w-full select-none"
                />
              </m.div>
            </m.div>
          </div>
        </div>

        <div className="in-copy">
          <div className="grid">
            <m.div
              className="col-start-1 row-start-1 self-end lg:self-center"
              style={{ opacity: introOpacity, y: introY, filter: introBlur }}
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
  const filter = useTransform(progress, (v) => {
    const blur = layerPose(index, n, v).blur;
    return blur < 0.2 ? "none" : `blur(${r3(blur)}px)`;
  });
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
          "--fog": fog,
          transform,
          opacity,
          filter,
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
    const offset = (index - f!) * 44;
    return index === 0 ? offset + (1 - range(v!, T.copyIn)) * 28 : offset;
  });
  const filter = useTransform(presence, (o) => (o > 0.98 ? "none" : `blur(${r3((1 - o) * 10)}px)`));
  return (
    <m.article
      aria-labelledby={`inside-${chapter.id}`}
      style={{ opacity: presence, y, filter }}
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
