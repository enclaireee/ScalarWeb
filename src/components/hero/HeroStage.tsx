"use client";

import {
  m,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppIcon } from "@/components/brand/AppIcon";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { usePageVisible, usePrefersReducedMotion } from "@/components/motion/hooks";
import { glideTo } from "@/components/motion/SmoothScroll";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Keycap } from "@/components/ui/Keycap";
import type { QuickPill } from "@/lib/examples";
import type { GlassScene, Pose } from "./glass-scene";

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

/* Scroll choreography, as fractions of the stage's scroll distance. */
const T = {
  copyOut: [0.02, 0.1],
  fly: [0.05, 0.31],
  keysIn: [0.17, 0.22],
  press: [0.245, 0.27, 0.295],
  drop: [0.27, 0.3],
  swap: 0.315,
  grow: [0.29, 0.41],
  keysOut: [0.38, 0.43],
  type: [0.43, 0.66],
  open: [0.68, 0.78],
  result: [0.72, 0.8],
  caption1: [0.32, 0.38, 0.6, 0.66],
  caption2: [0.74, 0.8],
} as const;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const range = (p: number, [a, b]: readonly [number, number]) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Quick Bar geometry in its own units (FloatingPanelController): 600 wide, 62 tall, r 24. */
const BAR = { width: 600, row: 62, radius: 24, slot: { x: 32, y: 31 }, glyph: 20 };

type Layout = {
  width: number;
  height: number;
  /** Hero glyph: centre and height. */
  hero: { x: number; y: number; height: number };
  /** Quick Bar frame's top left and its unit. */
  bar: { x: number; y: number; u: number; width: number };
};

function measureLayout(stage: HTMLElement, frame: HTMLElement): Layout {
  const box = stage.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  const width = box.width;
  const height = box.height;
  const u = Math.min(1, f.width / BAR.width);
  return {
    width,
    height,
    hero: { x: width / 2, y: height * 0.42, height: Math.min(height * 0.5, width * 0.66, 540) },
    bar: { x: f.left - box.left, y: f.top - box.top, u, width: f.width },
  };
}

/**
 * The opening of the page. A live glass ƒ floats in front of the wordmark and bends it; scrolling
 * flies the ƒ into the Quick Bar while ⌥ Space is pressed, the bar grows out of it, the visitor's
 * scroll types an equation and the answer appears. Pressing ⌥ Space on the page jumps there.
 */
export function HeroStage({ downloadHref, meta, example }: HeroStageProps) {
  const reduce = usePrefersReducedMotion();
  if (reduce) return <StillStage downloadHref={downloadHref} meta={meta} example={example} />;
  return <ScrollStage downloadHref={downloadHref} meta={meta} example={example} />;
}

function ScrollStage({ downloadHref, meta, example }: HeroStageProps) {
  const stageRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLHeadingElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GlassScene | null>(null);
  const layoutRef = useRef<Layout | null>(null);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [typed, setTyped] = useState(0);
  const unit = useMotionValue(1);
  const frameWidth = useMotionValue(BAR.width);
  const openHeight = useMotionValue(232);
  const pageVisible = usePageVisible();

  const { scrollYProgress: p } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const copyOpacity = useTransform(p, [...T.copyOut], [1, 0]);
  const copyY = useTransform(p, [0, 0.12], [0, -70]);
  const copyBlur = useTransform(p, [...T.copyOut], [0, 12]);
  const copyFilter = useMotionTemplate`blur(${copyBlur}px)`;
  const hintOpacity = useTransform(p, [0, 0.03], [1, 0]);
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
  const markOpacity = useTransform(p, (v) => (v >= T.swap ? 1 : 0));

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

  const poseAt = useCallback((v: number): Pose | null => {
    const layout = layoutRef.current;
    if (!layout) return null;
    const f = easeInOut(range(v, T.fly));
    const { hero, bar } = layout;
    const slotX = bar.x + BAR.slot.x * bar.u;
    const slotY = bar.y + BAR.slot.y * bar.u;
    const slotH = BAR.glyph * bar.u;
    // An arc: the glyph lifts a little before it dives into the slot.
    const arc = Math.sin(f * Math.PI) * -layout.height * 0.07;
    const x = lerp(hero.x, slotX, f);
    const y = lerp(hero.y, slotY, f) + arc;
    // The glass keeps its size while the keys arrive, then dives into the slot.
    const height = v >= T.swap ? 0 : lerp(hero.height, slotH, Math.pow(f, 1.8));
    const g = easeInOut(range(v, T.grow));
    const barCx = bar.x + lerp(BAR.row * bar.u, bar.width, g) / 2;
    const barCy = bar.y + BAR.row * bar.u * 0.5 + range(v, T.open) * 70 * bar.u;
    const glowX = f < 1 ? x : barCx;
    const glowY = f < 1 ? y : barCy;
    const glowRadius = lerp(
      hero.height * 1.05,
      Math.max(slotH * 6, bar.width * 0.62 * g),
      easeOut(f),
    );
    return {
      x,
      y,
      height,
      spin: f * Math.PI * 2,
      wordmark: 1 - range(v, T.copyOut),
      glowX,
      glowY,
      glowRadius,
      glow: lerp(1, 0.85, f),
    };
  }, []);

  const pushPose = useCallback(() => {
    const pose = poseAt(p.get());
    if (pose) sceneRef.current?.setPose(pose);
  }, [p, poseAt]);

  useMotionValueEvent(p, "change", (v) => {
    const scene = sceneRef.current;
    if (scene) {
      if (v < T.swap) scene.startLoop();
      // Stop first, so the pose below paints one last frame without the glyph.
      else scene.stop();
    }
    pushPose();
    const n = example.input.length;
    setTyped(Math.round(range(v, T.type) * n));
  });

  // Layout: measure the stage and the bar frame, and the open bar's natural height.
  useLayoutEffect(() => {
    const stage = viewRef.current;
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!stage || !frame || !content) return;
    const update = () => {
      layoutRef.current = measureLayout(stage, frame);
      unit.set(layoutRef.current.bar.u);
      frameWidth.set(layoutRef.current.bar.width);
      openHeight.set(content.offsetHeight);
      const scene = sceneRef.current;
      if (scene) {
        const { width, height } = layoutRef.current;
        scene.setSize(width, height, Math.min(window.devicePixelRatio || 1, 1.75));
        syncWordmark(scene, wordRef.current, stage);
      }
      pushPose();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [pushPose, unit, frameWidth, openHeight]);

  // The WebGL scene: loaded after hydration, themed from the page's own tokens.
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = viewRef.current;
    if (!canvas || !stage) return;
    let disposed = false;
    let scene: GlassScene | null = null;
    let themeObserver: MutationObserver | null = null;

    (async () => {
      try {
        if (!hasFastWebGL()) {
          setFailed(true);
          return;
        }
        const { GlassScene } = await import("./glass-scene");
        if (disposed) return;
        scene = new GlassScene(canvas);
        sceneRef.current = scene;
        scene.onLost = () => setFailed(true);
        const applyTheme = () => {
          const styles = getComputedStyle(document.documentElement);
          scene?.setTheme({
            dark: document.documentElement.classList.contains("dark"),
            ground: styles.getPropertyValue("--canvas").trim() || "#f4f5f7",
            ink: styles.getPropertyValue("--ink").trim() || "#0e0f13",
          });
        };
        applyTheme();
        themeObserver = new MutationObserver(applyTheme);
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["class"],
        });
        const layout = layoutRef.current ?? measureLayout(stage, frameRef.current!);
        layoutRef.current = layout;
        scene.setSize(layout.width, layout.height, Math.min(window.devicePixelRatio || 1, 1.75));
        await document.fonts.ready;
        if (disposed) return;
        syncWordmark(scene, wordRef.current, stage);
        scene.onFirstFrame = () => setLive(true);
        pushPose();
        if (p.get() < T.swap) scene.startLoop();
      } catch {
        setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      themeObserver?.disconnect();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [p, pushPose]);

  // Pause the render loop off screen and in background tabs.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      const scene = sceneRef.current;
      if (!scene) return;
      if (entry?.isIntersecting && pageVisible && p.get() < T.swap) scene.startLoop();
      else scene.stop();
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [p, pageVisible]);

  // The glass leans toward the pointer.
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const scene = sceneRef.current;
      if (!scene || event.pointerType === "touch") return;
      scene.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // ⌥ Space on the page does what it does on a Mac with Scalar: summons the Quick Bar.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!event.altKey || event.code !== "Space" || event.metaKey || event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      const stage = stageRef.current;
      if (!stage) return;
      event.preventDefault();
      const top = stage.getBoundingClientRect().top + window.scrollY;
      const distance = stage.offsetHeight - window.innerHeight;
      glideTo(top + distance * 0.82);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const text = example.input.slice(0, typed);
  const hasInput = typed > 0;

  return (
    <section ref={stageRef} aria-label="Scalar" className="hero-stage relative">
      <div ref={viewRef} className="hero-view sticky top-0 h-svh overflow-hidden">
        {/* The glass's light for first paint, until the canvas paints its own. */}
        {failed ? null : (
          <div
            aria-hidden="true"
            className="absolute inset-0 molten-glow [background-size:52%_60%,90%_90%] [background-position:50%_42%]"
          />
        )}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 size-full transition-opacity duration-700 ease-out ${live && !failed ? "opacity-100" : "opacity-0"}`}
        />
        {/* The opening: wordmark (painted again inside the glass scene), line and action. */}
        <m.div
          style={{ opacity: copyOpacity, y: copyY, filter: copyFilter }}
          className="absolute inset-0"
        >
          {failed ? (
            // No GPU for the glass: the rendered icon stands above the wordmark instead.
            <div
              aria-hidden="true"
              className="absolute top-[calc(42%-0.38*clamp(84px,min(21vw,36svh),330px)-20px)] left-1/2 -translate-x-1/2 -translate-y-full"
            >
              <AppIcon
                size={112}
                priority
                className="drop-shadow-[0_18px_30px_rgba(20,22,32,0.2)]"
              />
            </div>
          ) : null}
          <h1
            ref={wordRef}
            className={`hero-word absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-[38%] font-display leading-none font-semibold tracking-[-0.045em] whitespace-nowrap transition-colors duration-700 ${
              live && !failed ? "text-transparent" : "text-ink"
            }`}
          >
            Scalar
          </h1>
          <div className="absolute inset-x-0 top-[calc(42%+min(25svh,33vw,270px)+3svh)] flex flex-col items-center px-6 text-center">
            <p className="font-display text-[clamp(20px,2.3vw,28px)] leading-tight font-medium tracking-[-0.02em] text-ink">
              Math, one keystroke away.
            </p>
            <p className="mt-2.5 max-w-[46ch] text-[15px] leading-snug text-ink-2 sm:text-[16px]">
              {DESCRIPTION_LINE}
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
              <ButtonLink href={downloadHref} size="large">
                <Icon name="download" size={18} strokeWidth={2} />
                Download for Mac
              </ButtonLink>
            </div>
            <p className="mt-3.5 text-[13px] text-ink-2">{meta}</p>
          </div>
        </m.div>

        <m.p
          aria-hidden="true"
          style={{ opacity: hintOpacity }}
          className="absolute inset-x-0 bottom-6 hidden items-center justify-center gap-2 text-[13px] text-ink-3 sm:flex [@media(max-height:780px)]:hidden!"
        >
          Scroll, or press
          <Keycap size={11}>⌥</Keycap>
          <Keycap size={11} span={2}>
            Space
          </Keycap>
        </m.p>

        {/* Captions for the demo. */}
        <div className="absolute inset-x-0 top-[calc(38svh-clamp(72px,11svh,120px))] px-6 text-center">
          <m.p
            style={{ opacity: caption1, y: caption1Y }}
            className="absolute inset-x-0 font-display text-[clamp(28px,4vw,52px)] leading-none font-semibold tracking-[-0.035em] text-ink"
          >
            ⌥ Space, from any app.
          </m.p>
          <m.p
            style={{ opacity: caption2, y: caption2Y }}
            className="absolute inset-x-0 font-display text-[clamp(28px,4vw,52px)] leading-none font-semibold tracking-[-0.035em] text-ink"
          >
            The answer, as you type.
          </m.p>
        </div>

        {/* The Quick Bar, at its real size. */}
        <div
          ref={frameRef}
          className="qb-frame absolute top-[38svh] left-1/2 w-[min(600px,calc(100vw-32px))] -translate-x-1/2"
        >
          <div className="qb relative" aria-hidden="true">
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
                  <span className="flex min-w-0 flex-1 items-center text-[calc(22*var(--u))] leading-none whitespace-pre text-ink tabular-nums">
                    {hasInput ? (
                      <>
                        <span className="truncate">{text}</span>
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
          </div>
          <p className="sr-only">
            Quick Bar demo. Input: {example.input}. The result appears as you type.
          </p>
        </div>

        <m.div
          aria-hidden="true"
          style={{ opacity: keysOpacity, y: keysY, "--press": press } as never}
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

/** A steady caret in the brand's molten orange. */
function Caret() {
  return <span className="mx-1 h-26 w-[2px] shrink-0 rounded-full bg-orange" />;
}

/**
 * Whether the browser offers WebGL 2 on a GPU. Software renderers take seconds per glass frame,
 * so they get the still icon instead. `?software-gl` forces the scene, for headless screenshots.
 */
function hasFastWebGL() {
  if (new URLSearchParams(window.location.search).has("software-gl")) return true;
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  // Not every browser flags software rendering as a caveat, so ask for the renderer's name too.
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

/** Paints the DOM heading's exact text, font and position into the glass scene. */
function syncWordmark(scene: GlassScene, heading: HTMLHeadingElement | null, stage: HTMLElement) {
  if (!heading) return;
  const styles = getComputedStyle(heading);
  const size = parseFloat(styles.fontSize);
  const font = `${styles.fontWeight} ${size}px ${styles.fontFamily}`;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font;
  const metrics = probe.measureText(heading.textContent ?? "");
  const ascent = metrics.fontBoundingBoxAscent ?? size * 0.95;
  const descent = metrics.fontBoundingBoxDescent ?? size * 0.25;
  const lineHeight = parseFloat(styles.lineHeight) || size;
  // The heading's box ignores the copy's scroll transform: measure without it.
  const box = heading.getBoundingClientRect();
  const parent = heading.parentElement!.getBoundingClientRect();
  const stageBox = stage.getBoundingClientRect();
  const offsetY = parent.top - stageBox.top;
  const top = box.top - stageBox.top - offsetY;
  const baseline = top + (lineHeight - (ascent + descent)) / 2 + ascent;
  scene.setWordmark({
    text: heading.textContent ?? "",
    font,
    x: box.left - stageBox.left,
    baseline,
    letterSpacing: styles.letterSpacing === "normal" ? "0px" : styles.letterSpacing,
  });
}

/** Reduce Motion: the same opening and the finished Quick Bar, without pinning or scrubbing. */
function StillStage({ downloadHref, meta, example }: HeroStageProps) {
  return (
    <section aria-label="Scalar" className="relative isolate px-6 pt-32 pb-24 text-center">
      <AppIcon
        size={176}
        priority
        className="mx-auto drop-shadow-[0_32px_44px_rgba(255,106,16,0.3)]"
      />
      <h1 className="mt-8 font-display text-[clamp(72px,14vw,180px)] leading-none font-semibold tracking-[-0.045em] text-ink">
        Scalar
      </h1>
      <p className="mt-6 font-display text-[clamp(20px,2.3vw,28px)] font-medium tracking-[-0.02em] text-ink">
        Math, one keystroke away.
      </p>
      <p className="mx-auto mt-3 max-w-[46ch] text-[16px] leading-snug text-ink-2">
        {DESCRIPTION_LINE}
      </p>
      <div className="mt-7 flex justify-center">
        <ButtonLink href={downloadHref} size="large">
          <Icon name="download" size={18} strokeWidth={2} />
          Download for Mac
        </ButtonLink>
      </div>
      <p className="mt-3.5 text-[13px] text-ink-2">{meta}</p>

      <p className="mt-28 font-display text-[clamp(28px,4vw,52px)] leading-none font-semibold tracking-[-0.035em] text-ink">
        The answer, as you type.
      </p>
      <div className="qb-frame mx-auto mt-10 w-[min(600px,100%)] text-left">
        <StaticBar example={example} />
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
