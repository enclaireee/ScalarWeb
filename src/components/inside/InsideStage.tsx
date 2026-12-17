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
import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { glideTo } from "@/components/motion/SmoothScroll";
import { clamp01, easeInOut, easeOut, lerp, range } from "@/components/glyph/pose";
import { T, activeChapterAt, beatPhase, openProgress, progressOf, rawChapterAt } from "./timeline";
import { Keycap } from "@/components/ui/Keycap";

export type CalloutPin = {
  label: string;
  detail?: string;
  /** Target point inside the window screenshot (% of width, % of height). */
  px: number;
  py: number;
  /** Floating tag anchor relative to the window box (% of width, % of height). */
  tx: number;
  ty: number;
  align: "left" | "right";
};

export type ReticleSpec = {
  px: number;
  py: number;
  label: string;
  detail: string;
};

export type HistorySpecimen = {
  expr: string;
  result: string;
};

export type GlyphAnchor = {
  /** Position inside the window box (% of width, % of height). */
  x: number;
  y: number;
  mode: "stand" | "pen";
  scale?: number;
  roll?: number;
};

export type Chapter = {
  id: string;
  name: string;
  shortName: string;
  watermark: string;
  text: string;
  keys?: { label: string; span?: number }[];
  image: StaticImageData;
  alt: string;
  /** Width of the window in the scene, as a fraction of the stage unit --w. */
  width: number;
  anchor: GlyphAnchor;
  pins?: CalloutPin[];
  reticle?: ReticleSpec;
  specimens?: HistorySpecimen[];
};

type StageProps = { chapters: Chapter[]; intro: string; glyph: StaticImageData };

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const len = (v: number) => `calc(${r3(v)} * var(--w))`;

type WindowPose = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  o: number;
  /** Optional split multiplier for History (applied via CSS --split so mobile stays centred). */
  splitX?: number;
  /** Applies CSS --open-y spread during the opening constellation so mobile portrait stays clear of the title. */
  constellation?: boolean;
};

/**
 * Asymmetric 3D constellation framing the opening "What's inside." title before scroll begins.
 * Each window sits in a distinct depth plane so the visitor reads the app's breadth at a glance.
 */
const CONSTELLATION: WindowPose[] = [
  // 0: Quick Mode — upper-right hero teaser
  {
    x: 0.34,
    y: -0.26,
    z: 0.06,
    rx: 10,
    ry: -16,
    rz: -2.5,
    scale: 0.46,
    o: 0.96,
    constellation: true,
  },
  // 1: Plotter — lower-left mid-plane
  {
    x: -0.44,
    y: 0.22,
    z: -0.08,
    rx: 8,
    ry: 18,
    rz: 3.5,
    scale: 0.42,
    o: 0.88,
    constellation: true,
  },
  // 2: Workbench — upper-left deep plane
  {
    x: -0.38,
    y: -0.24,
    z: -0.24,
    rx: 12,
    ry: 14,
    rz: -2,
    scale: 0.38,
    o: 0.72,
    constellation: true,
  },
  // 3: History — far-right vertical accent
  { x: 0.5, y: 0.16, z: -0.1, rx: 6, ry: -20, rz: 2.5, scale: 0.52, o: 0.84, constellation: true },
  // 4: Conventions — lower-right deep plane
  {
    x: 0.14,
    y: 0.25,
    z: -0.22,
    rx: 14,
    ry: -8,
    rz: -1.5,
    scale: 0.36,
    o: 0.66,
    constellation: true,
  },
];

/**
 * Computes each window's bespoke 3D camera choreography as a pure function of scroll progress `p`.
 * Every chapter enters, acts, and exits differently — no repetitive single-rail shuffling.
 */
function computeWindowPose(index: number, p: number, n: number): WindowPose {
  const c = CONSTELLATION[index] ?? CONSTELLATION[0]!;
  const openT = openProgress(p);
  const { enter, exit, dwell, presence } = beatPhase(p, index, n);

  // Opening phase for non-first windows: radially part outward and clear cleanly before chapters start.
  if (index > 0 && p < T.chapters[0]) {
    const out = easeInOut(range(p, T.constellationOut));
    return {
      x: c.x * (1 + out * 0.55),
      y: c.y * (1 + out * 0.45),
      z: c.z - out * 0.35,
      rx: c.rx,
      ry: c.ry,
      rz: c.rz,
      scale: c.scale * (1 - out * 0.12),
      o: c.o * (1 - out),
      constellation: true,
    };
  }

  // Beat 0: Quick Mode — glides seamlessly from constellation perch into Spotlight centre-stage,
  // breathes subtly on dwell, then lifts up and recedes like dismissing Spotlight.
  if (index === 0) {
    const activePose: WindowPose = {
      x: 0,
      y: -0.02 - exit * 0.36,
      z: -exit * 0.36,
      rx: exit * 14,
      ry: 0,
      rz: 0,
      scale: 1 - exit * 0.14,
      o: presence,
    };
    if (openT < 1) {
      return {
        x: lerp(c.x, activePose.x, openT),
        y: lerp(c.y, activePose.y, openT),
        z: lerp(c.z, activePose.z, openT),
        rx: lerp(c.rx, activePose.rx, openT),
        ry: lerp(c.ry, activePose.ry, openT),
        rz: lerp(c.rz, activePose.rz, openT),
        scale: lerp(c.scale, activePose.scale, openT),
        o: lerp(c.o, 1, openT),
        constellation: openT < 0.85,
      };
    }
    return activePose;
  }

  // Beat 1: Plotter — sweeps up from lower-right; mid-dwell performs a smooth Macro Camera Zoom
  // right into the Bode magnitude/phase curves and −3 dB corner frequency, then sweeps left-back.
  if (index === 1) {
    const zoomBell = Math.sin(Math.PI * clamp01((dwell - 0.1) / 0.78));
    const zoom = zoomBell * zoomBell * 0.22; // smooth peak at 1.22×
    return {
      x: (1 - enter) * 0.24 - exit * 0.42 + zoom * 0.12,
      y: (1 - enter) * 0.34 - zoom * 0.24 - exit * 0.08,
      z: -(1 - enter) * 0.28 - exit * 0.38,
      rx: -(1 - enter) * 14 + exit * 6,
      ry: -(1 - enter) * 10 + exit * 18,
      rz: 0,
      scale: lerp(0.86, 1, enter) + zoom - exit * 0.12,
      o: presence,
    };
  }

  // Beat 2: The Workbench — dramatic ⌘ ↩ expansion bloom forward from depth to full command,
  // then glides cleanly left into History.
  if (index === 2) {
    return {
      x: -exit * 0.46,
      y: (1 - enter) * 0.12 - exit * 0.04,
      z: -(1 - enter) * 0.52 - exit * 0.34,
      rx: (1 - enter) * 11,
      ry: exit * 14,
      rz: 0,
      scale: lerp(0.76, 1, enter) - exit * 0.12,
      o: presence,
    };
  }

  // Beat 3: History — enters from the right as an architectural vertical blade offset right of
  // centre on desktop (via splitX) to pair with live calculation specimens on the left.
  if (index === 3) {
    return {
      x: (1 - enter) * 0.48 - exit * 0.18,
      y: (1 - enter) * 0.08 - exit * 0.36,
      z: -(1 - enter) * 0.2 - exit * 0.3,
      rx: exit * 10,
      ry: lerp(-22, -4, enter) + dwell * 2.5 + exit * 12,
      rz: 0,
      scale: lerp(0.88, 1, enter) - exit * 0.1,
      o: presence,
      splitX: 0.21,
    };
  }

  // Beat 4: Your conventions — 3D tilt-and-settle from lower-left into crisp flat focus,
  // staying proudly framed through the end of the section.
  return {
    x: -(1 - enter) * 0.22,
    y: (1 - enter) * 0.32,
    z: -(1 - enter) * 0.26,
    rx: (1 - enter) * 15,
    ry: -(1 - enter) * 13,
    rz: 0,
    scale: lerp(0.88, 1, enter),
    o: presence,
  };
}

export function InsideStage({ chapters, intro, glyph }: StageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageBoxRef = useRef<{ left: number; top: number; width: number; height: number } | null>(
    null,
  );
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const n = chapters.length;

  const [active, setActive] = useState(-1);
  const dockBiasTarget = useMotionValue(0);
  const dockBias = useSpring(dockBiasTarget, { stiffness: 120, damping: 24, mass: 0.6 });
  useMotionValueEvent(p, "change", (v) => {
    const next = activeChapterAt(v, n);
    setActive((prev) => (prev === next ? prev : next));
  });

  const jumpTo = useCallback(
    (index: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      const distance = section.offsetHeight - window.innerHeight;
      glideTo(top + distance * progressOf(index, n));
    },
    [n],
  );

  // Tactile 1–5 keyboard shortcuts when this section is actively in view.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const num = Number(event.key);
      if (num < 1 || num > n) return;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.4 || rect.bottom < window.innerHeight * 0.6) return;
      event.preventDefault();
      jumpTo(num - 1);
    };
    const onResize = () => {
      stageBoxRef.current = null;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [jumpTo, n]);

  // Smooth spring pointer parallax across the entire spatial stage.
  // Cache stage bounds on pointer enter to avoid synchronous layout reflows on every mousemove.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltX = useSpring(pointerX, { stiffness: 75, damping: 20, mass: 0.55 });
  const tiltY = useSpring(pointerY, { stiffness: 75, damping: 20, mass: 0.55 });

  const onPointerEnter = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const r = event.currentTarget.getBoundingClientRect();
    stageBoxRef.current = { left: r.left, top: r.top, width: r.width, height: r.height };
  }, []);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "mouse") return;
      let box = stageBoxRef.current;
      if (!box) {
        const r = event.currentTarget.getBoundingClientRect();
        box = { left: r.left, top: r.top, width: r.width, height: r.height };
        stageBoxRef.current = box;
      }
      pointerX.set(((event.clientX - box.left) / box.width - 0.5) * 2);
      pointerY.set(((event.clientY - box.top) / box.height - 0.5) * 2);
    },
    [pointerX, pointerY],
  );

  const onPointerLeave = useCallback(() => {
    stageBoxRef.current = null;
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const onDockHover = useCallback(
    (index: number | null) => {
      dockBiasTarget.set(index === null ? 0 : (index - (n - 1) / 2) * 1.15);
    },
    [dockBiasTarget, n],
  );

  // Subtle world tilt reacting to pointer + gentle spring nudge when hovering Dock items.
  const worldTransform = useTransform([tiltX, tiltY, dockBias], ([tx, ty, db]: number[]) => {
    const rx = r3(-ty! * 2.6);
    const ry = r3(tx! * 3.4 + db!);
    return `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });

  // Engineering coordinate paper shifts smoothly in parallax with scroll & pointer.
  const gridTransform = useTransform([p, tiltX, tiltY], ([v, tx, ty]: number[]) => {
    const gx = r3(-v! * 140 - tx! * 14);
    const gy = r3(-v! * 48 - ty! * 10);
    return `translate3d(${gx}px, ${gy}px, 0)`;
  });

  // Opening title drifts backward in Z-depth and clears smoothly.
  const introOpacity = useTransform(p, [...T.introOut], [1, 0]);
  const introTransform = useTransform(p, (v) => {
    const t = easeInOut(range(v, T.introOut));
    return `translate3d(0, ${r3(-t * 28)}px, 0) scale(${r3(1 - t * 0.09)})`;
  });

  // Floating macOS Liquid Glass Dock glides up once Beat 1 begins.
  const dockOpacity = useTransform(p, [...T.dockIn], [0, 1]);
  const dockY = useTransform(p, [...T.dockIn], [24, 0]);
  const dockVisibility = useTransform(dockOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));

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
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        {/* Parallax engineering coordinate paper — gives depth and refracts behind the Dock */}
        <div aria-hidden="true" className="in-grid-mask">
          <m.div className="in-grid" style={{ transform: gridTransform }} />
        </div>

        {/* Opening monumental title + 3D ƒ stand anchor */}
        <m.div
          className="in-opening"
          style={{
            opacity: introOpacity,
            transform: introTransform,
            pointerEvents: active === -1 ? "auto" : "none",
          }}
        >
          <span
            data-glyph="in-stand"
            aria-hidden="true"
            className="in-stand"
            style={{ "--glyph-ratio": glyph.height / glyph.width } as CSSProperties}
          />
          <h2
            id="features-title"
            className="text-center text-[clamp(48px,6.2vw,96px)] leading-[0.95] font-semibold tracking-[-0.04em] text-ink"
          >
            What’s inside.
          </h2>
          <p className="mt-5 max-w-[44ch] text-center text-[16px] leading-relaxed text-ink-2 sm:text-[19px]">
            {intro}
          </p>
        </m.div>

        {/* Active chapter caption strip: crisp One-Line header + scroll-pressed keycaps */}
        <div className="in-caption-bar">
          <div className="grid">
            {chapters.map((chapter, index) => (
              <ChapterHeader
                key={chapter.id}
                chapter={chapter}
                index={index}
                n={n}
                progress={p}
                active={active === index}
              />
            ))}
          </div>
        </div>

        {/* Full-bleed centre spatial canvas */}
        <div aria-hidden="true" className="in-space">
          {/* Giant architectural ghosted chapter typography gliding behind the windows */}
          <div className="in-watermarks">
            {chapters.map((chapter, index) => (
              <WatermarkWord
                key={chapter.id}
                word={chapter.watermark}
                index={index}
                n={n}
                progress={p}
              />
            ))}
          </div>

          <div className="in-camera">
            <span data-glyph="in-ruler" className="in-ruler" />
            <m.div className="in-world" style={{ transform: worldTransform }}>
              {chapters.map((chapter, index) => (
                <WindowBeat
                  key={chapter.id}
                  chapter={chapter}
                  index={index}
                  n={n}
                  progress={p}
                  isActive={active === index}
                />
              ))}

              {/* Editorial real-math specimens paired alongside the vertical History blade */}
              {chapters[3]?.specimens ? (
                <HistorySpecimens specimens={chapters[3].specimens} index={3} n={n} progress={p} />
              ) : null}
            </m.div>
          </div>
        </div>

        {/* Tactile Floating macOS Liquid Glass Dock */}
        <m.nav
          aria-label="Scalar features"
          style={{ opacity: dockOpacity, y: dockY, visibility: dockVisibility }}
          className="in-dock-wrap"
        >
          <ol className="in-dock glass">
            {chapters.map((chapter, index) => (
              <DockItem
                key={chapter.id}
                chapter={chapter}
                index={index}
                n={n}
                progress={p}
                current={active === index}
                onSelect={jumpTo}
                onHover={onDockHover}
              />
            ))}
          </ol>
        </m.nav>
      </div>
    </section>
  );
}

const WatermarkWord = memo(function WatermarkWord({
  word,
  index,
  n,
  progress,
}: {
  word: string;
  index: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, (v) => {
    const open = range(v, T.firstCopyIn);
    const { presence } = beatPhase(v, index, n);
    return r3(presence * (index === 0 ? open : 1));
  });
  const x = useTransform(progress, (v) => {
    const { d } = beatPhase(v, index, n);
    return `${r3(-d * 110)}px`;
  });

  return (
    <m.span className="in-watermark" style={{ opacity, x }}>
      {word}
    </m.span>
  );
});

const ChapterHeader = memo(function ChapterHeader({
  chapter,
  index,
  n,
  progress,
  active,
}: {
  chapter: Chapter;
  index: number;
  n: number;
  progress: MotionValue<number>;
  active: boolean;
}) {
  // Tighter fade window than the 3D windows so outgoing text clears completely before incoming
  // text appears — zero double-exposure text overlap during scroll transitions.
  const opacity = useTransform(progress, (v) => {
    const { d } = beatPhase(v, index, n);
    const fadeIn = index === 0 ? range(v, T.firstCopyIn) : clamp01((d + 0.46) / 0.16);
    const fadeOut = index === n - 1 ? 1 : clamp01(1 - (d - 0.3) / 0.16);
    return r3(Math.min(fadeIn, fadeOut));
  });

  const y = useTransform(progress, (v) => {
    const { d } = beatPhase(v, index, n);
    const base = -d * 18;
    if (index === 0) return r3(base + (1 - range(v, T.firstCopyIn)) * 18);
    return r3(base);
  });

  // Physical keycap press peaks smoothly during the chapter's dwell window.
  const keyPress = useTransform(progress, (v) => {
    const { dwell } = beatPhase(v, index, n);
    return r3(Math.sin(Math.PI * clamp01((dwell - 0.14) / 0.34)));
  });

  return (
    <m.article
      aria-labelledby={`inside-${chapter.id}`}
      style={{ opacity, y }}
      className={`col-start-1 row-start-1 flex flex-col items-center text-center ${
        active ? "" : "pointer-events-none"
      }`}
    >
      <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
        <h3
          id={`inside-${chapter.id}`}
          className="text-[clamp(26px,3vw,40px)] leading-[1.04] font-semibold tracking-[-0.036em] text-ink"
        >
          {chapter.name}
        </h3>
        {chapter.keys ? (
          <m.span
            aria-hidden="true"
            className="flex gap-1.5"
            style={{ "--press": keyPress } as unknown as CSSProperties}
          >
            {chapter.keys.map((key) => (
              <Keycap key={key.label} size={11} span={key.span}>
                {key.label}
              </Keycap>
            ))}
          </m.span>
        ) : null}
      </div>
      <p className="mt-2 max-w-[56ch] text-[14.5px] leading-[1.48] text-ink-2 sm:mt-2.5 sm:text-[16.5px]">
        {chapter.text}
      </p>
      <span className="sr-only">{chapter.alt}</span>
    </m.article>
  );
});

const WindowBeat = memo(function WindowBeat({
  chapter,
  index,
  n,
  progress,
  isActive,
}: {
  chapter: Chapter;
  index: number;
  n: number;
  progress: MotionValue<number>;
  isActive: boolean;
}) {
  const transform = useTransform(progress, (v) => {
    const pose = computeWindowPose(index, v, n);
    const xExpr = pose.splitX
      ? `calc((${r3(pose.x)} + ${r3(pose.splitX)} * var(--split, 1)) * var(--w))`
      : len(pose.x);
    const yExpr = pose.constellation
      ? `calc(${r3(pose.y)} * var(--open-y, 1) * var(--w))`
      : len(pose.y);
    return [
      "translate(-50%, -50%)",
      `translate3d(${xExpr}, ${yExpr}, ${len(pose.z)})`,
      `rotateX(${r3(pose.rx)}deg)`,
      `rotateY(${r3(pose.ry)}deg)`,
      `rotateZ(${r3(pose.rz)}deg)`,
      `scale(${r3(pose.scale)})`,
    ].join(" ");
  });

  const opacity = useTransform(progress, (v) => r3(computeWindowPose(index, v, n).o));
  // Hide completely transparent windows from paint/compositing while preserving layout rect for GlyphConductor.
  const visibility = useTransform(opacity, (o) => (o <= 0.002 ? "hidden" : "visible"));

  // Precision overlays (pins & Bode reticle) reveal cleanly during the chapter's dwell.
  const overlayAlpha = useTransform(progress, (v) => {
    if (v < T.chapters[0]) return 0;
    const { dwell, presence } = beatPhase(v, index, n);
    const inT = easeOut(clamp01((dwell - 0.08) / 0.24));
    const outT = index === n - 1 ? 1 : clamp01(1 - (dwell - 0.82) / 0.18);
    return r3(Math.min(inT, outT, presence));
  });

  const overlayShift = useTransform(
    overlayAlpha,
    (a) => `translate3d(0, ${r3((1 - a) * 10)}px, 0)`,
  );

  const ratio = chapter.image.height / chapter.image.width;
  const radius = 46 / chapter.image.width;

  return (
    <m.div
      className="in-layer"
      style={
        {
          "--lw": chapter.width,
          "--ratio": ratio,
          "--radius": radius,
          zIndex: isActive ? 20 : n - index,
          transform,
          opacity,
          visibility,
        } as unknown as CSSProperties
      }
    >
      <div className="in-window-shell">
        <Image
          src={chapter.image}
          alt=""
          sizes="(min-width: 1024px) 62vw, 92vw"
          draggable={false}
          className="block h-full w-full select-none"
        />
      </div>

      {/* Bespoke focal anchor for the travelling 3D molten glass ƒ (read live by GlyphConductor) */}
      <span
        data-glyph="in-anchor"
        data-index={index}
        data-mode={chapter.anchor.mode}
        data-scale={chapter.anchor.scale ?? 1}
        data-roll={chapter.anchor.roll ?? 0}
        className="in-anchor"
        style={{
          left: `${chapter.anchor.x}%`,
          top: `${chapter.anchor.y}%`,
        }}
      />

      {/* Molten-orange precision reticle for the Plotter macro beat */}
      {chapter.reticle ? <BodeReticle reticle={chapter.reticle} alpha={overlayAlpha} /> : null}

      {/* Precision callout pins anchored to real UI coordinates inside the screenshot */}
      {chapter.pins?.length ? (
        <m.div className="in-pins" style={{ opacity: overlayAlpha, transform: overlayShift }}>
          <svg
            className="in-pin-wires"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {chapter.pins.map((pin) => (
              <g key={pin.label}>
                <line
                  x1={pin.px}
                  y1={pin.py}
                  x2={pin.tx}
                  y2={pin.ty}
                  className="in-pin-line"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            ))}
          </svg>
          {chapter.pins.map((pin) => (
            <div key={pin.label} className="contents">
              <span className="in-pin-dot" style={{ left: `${pin.px}%`, top: `${pin.py}%` }} />
              <div
                className={`in-pin-tag ${pin.align === "right" ? "in-pin-tag-right" : "in-pin-tag-left"}`}
                style={{ left: `${pin.tx}%`, top: `${pin.ty}%` }}
              >
                <span className="in-pin-label">{pin.label}</span>
                {pin.detail ? <span className="in-pin-detail">{pin.detail}</span> : null}
              </div>
            </div>
          ))}
        </m.div>
      ) : null}
    </m.div>
  );
});

function BodeReticle({ reticle, alpha }: { reticle: ReticleSpec; alpha: MotionValue<number> }) {
  const scale = useTransform(alpha, (a) => r3(0.78 + a * 0.22));
  return (
    <div
      className="in-reticle-wrap"
      style={{
        left: `${reticle.px}%`,
        top: `${reticle.py}%`,
      }}
    >
      <m.div className="in-reticle-core" style={{ opacity: alpha, scale }}>
        <span className="in-reticle-ring" />
        <span className="in-reticle-cross-h" />
        <span className="in-reticle-cross-v" />
        <div className="in-reticle-badge">
          <span className="in-reticle-title">{reticle.label}</span>
          <span className="in-reticle-value">{reticle.detail}</span>
        </div>
      </m.div>
    </div>
  );
}

/**
 * Counter-parallax real calculation specimens that pair with the tall narrow History pane on
 * desktop, giving the narrow window editorial balance and showcasing Scalar's actual answers.
 */
const HistorySpecimens = memo(function HistorySpecimens({
  specimens,
  index,
  n,
  progress,
}: {
  specimens: HistorySpecimen[];
  index: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const containerOpacity = useTransform(progress, (v) => {
    if (v < T.chapters[0]) return 0;
    const { enter, exit, presence } = beatPhase(v, index, n);
    return r3(Math.min(enter, 1 - exit, presence));
  });

  const containerTransform = useTransform(progress, (v) => {
    const { enter, exit, dwell } = beatPhase(v, index, n);
    const xOffset = -(1 - enter) * 0.14 - exit * 0.12;
    const yParallax = (0.5 - dwell) * 0.08;
    return `translate(-50%, -50%) translate3d(calc((${r3(-0.22 + xOffset)}) * var(--w)), ${len(yParallax)}, 0)`;
  });

  return (
    <m.div
      className="in-specimens"
      style={{
        opacity: containerOpacity,
        transform: containerTransform,
      }}
    >
      {specimens.map((item, idx) => (
        <SpecimenRow
          key={item.expr}
          item={item}
          order={idx}
          index={index}
          n={n}
          progress={progress}
        />
      ))}
    </m.div>
  );
});

function SpecimenRow({
  item,
  order,
  index,
  n,
  progress,
}: {
  item: HistorySpecimen;
  order: number;
  index: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const rowTransform = useTransform(progress, (v) => {
    const { dwell } = beatPhase(v, index, n);
    const t = easeOut(clamp01((dwell - order * 0.08) / 0.28));
    const parallaxY = (0.5 - dwell) * (order - 1) * 14;
    return `translate3d(${r3((1 - t) * -20)}px, ${r3(parallaxY)}px, 0)`;
  });
  const rowOpacity = useTransform(progress, (v) => {
    const { dwell } = beatPhase(v, index, n);
    return r3(easeOut(clamp01((dwell - order * 0.08) / 0.24)));
  });

  return (
    <m.div className="in-specimen" style={{ opacity: rowOpacity, transform: rowTransform }}>
      <span className="in-specimen-expr">{item.expr}</span>
      <span className="in-specimen-result">{item.result}</span>
    </m.div>
  );
}

const DockItem = memo(function DockItem({
  chapter,
  index,
  n,
  progress,
  current,
  onSelect,
  onHover,
}: {
  chapter: Chapter;
  index: number;
  n: number;
  progress: MotionValue<number>;
  current: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
}) {
  // Real-time progress hairline inside the active pill showing exact scroll position in this beat.
  const beatFill = useTransform(progress, (v) => {
    const raw = rawChapterAt(v, n);
    return r3(clamp01(raw - index));
  });

  return (
    <li className="relative">
      <button
        type="button"
        onClick={() => onSelect(index)}
        onPointerEnter={() => onHover(index)}
        onPointerLeave={() => onHover(null)}
        aria-current={current ? "step" : undefined}
        className={`in-dock-btn ${current ? "in-dock-btn-active" : ""}`}
      >
        {current ? (
          <m.span
            layoutId="inside-dock-active"
            transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
            className="in-dock-pill"
          >
            <m.span className="in-dock-meter" style={{ scaleX: beatFill }} />
          </m.span>
        ) : null}
        <span className="relative z-10 hidden sm:inline">{chapter.name}</span>
        <span className="relative z-10 sm:hidden">{chapter.shortName}</span>
      </button>
    </li>
  );
});
