"use client";

import { cancelFrame, frame } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import type { GlassScene, Pose } from "./glass-scene";
import { createJourney } from "./journey";
import type { GlyphPose } from "./pose";

/** The glyph's share of its render's height (scalar-glyph-3d.png). */
const GLYPH_IN_RENDER = 0.927;
/** The sprite's height in CSS px before scaling. */
const SPRITE_HEIGHT = 600;
/** The light pool's box in CSS px before scaling (its radius is half of it). */
const GLOW_BOX = 1000;

/**
 * The one glass ƒ of the home page. It follows the route in journey.ts as the visitor scrolls:
 * a transparent WebGL canvas over the page draws it, and the warm light it throws sits behind
 * the page's content. On software WebGL (or without WebGL) its render follows the same route
 * instead. With Reduce Motion nothing travels: each section shows its still glyph.
 */
export function GlyphConductor() {
  const reduce = usePrefersReducedMotion();
  return reduce ? null : <LiveGlyph />;
}

type Mode = "loading" | "webgl" | "sprite";

function LiveGlyph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("loading");
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sprite = spriteRef.current;
    const glow = glowRef.current;
    if (!canvas || !sprite || !glow) return;
    const journey = createJourney();
    let scene: GlassScene | null = null;
    let useSprite = false;
    let disposed = false;
    // The last pose drawn, and a frame counter: a glass at rest is drawn every other frame.
    let last = "";
    let frameCount = 0;

    const resize = () => {
      journey.measure();
      scene?.setSize(
        window.innerWidth,
        window.innerHeight,
        Math.min(window.devicePixelRatio || 1, 1.75),
      );
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);
    window.addEventListener("resize", resize);
    void document.fonts?.ready.then(() => !disposed && resize());

    const tick = () => {
      if (document.hidden) return;
      const p = journey.poseAt(window.scrollY);
      placeGlow(glow, p);
      if (scene) {
        const next = toScene(p);
        scene.setPose(next);
        if (!scene.visible) {
          scene.hide();
          last = "";
          return;
        }
        // Scrolling moves the glass every frame; at rest only its slow sway does, which reads
        // the same at half the frame rate for half the GPU time.
        const key = `${next.x.toFixed(1)},${next.y.toFixed(1)},${next.height.toFixed(1)},${next.spin.toFixed(3)},${next.roll.toFixed(3)}`;
        frameCount++;
        if (key !== last || !scene.settled || frameCount % 2 === 0) {
          scene.draw();
          last = key;
        }
      } else if (useSprite) {
        placeSprite(sprite, p);
      }
    };
    frame.postRender(tick, true);

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      scene?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let themeObserver: MutationObserver | null = null;
    (async () => {
      const fallBack = () => {
        if (disposed) return;
        scene?.dispose();
        scene = null;
        useSprite = true;
        setMode("sprite");
      };
      try {
        if (!hasFastWebGL()) return fallBack();
        const { GlassScene } = await import("./glass-scene");
        if (disposed) return;
        const live = new GlassScene(canvas);
        live.onLost = fallBack;
        live.onFirstFrame = () => setPainted(true);
        const applyTheme = () => {
          const styles = getComputedStyle(document.documentElement);
          live.setTheme({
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
        scene = live;
        resize();
        setMode("webgl");
      } catch {
        fallBack();
      }
    })();

    return () => {
      disposed = true;
      cancelFrame(tick);
      observer.disconnect();
      themeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      scene?.dispose();
      scene = null;
    };
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden="true"
        className="glyph-glow pointer-events-none fixed top-0 left-0 -z-10 rounded-full molten-glow opacity-0"
        style={{ width: GLOW_BOX, height: GLOW_BOX }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-40 transition-opacity duration-700 ease-out ${
          mode === "webgl" && painted ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        ref={spriteRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-40 ${mode === "sprite" ? "" : "hidden"}`}
        style={{ height: SPRITE_HEIGHT }}
      >
        <Image
          src={glyphImage}
          alt=""
          sizes="400px"
          className="h-full w-auto drop-shadow-[-24px_36px_40px_rgba(255,106,16,0.3)]"
        />
      </div>
    </>
  );
}

function toScene(p: GlyphPose | null): Pose {
  if (!p) {
    return {
      x: 0,
      y: 0,
      height: 0,
      spin: 0,
      roll: 0,
      paper: 0,
      originX: 0,
      originY: 0,
      shadow: 0,
      glowX: 0,
      glowY: 0,
      glowRadius: 1,
      glow: 0,
    };
  }
  return {
    x: p.x,
    y: p.y,
    height: p.hidden ? 0 : p.height,
    spin: p.spin,
    roll: p.roll,
    paper: p.paper,
    originX: p.paperX,
    originY: p.paperY,
    shadow: p.shadow,
    glowX: p.glowX,
    glowY: p.glowY,
    glowRadius: p.glowRadius,
    glow: p.glow,
  };
}

/** The warm light behind the page's content: moved and scaled on the compositor only. */
function placeGlow(element: HTMLElement, p: GlyphPose | null) {
  if (!p || p.glow <= 0.001) {
    element.style.opacity = "0";
    return;
  }
  const scale = (p.glowRadius * 2) / GLOW_BOX;
  element.style.opacity = p.glow.toFixed(3);
  element.style.transform = `translate3d(${(p.glowX - GLOW_BOX / 2).toFixed(1)}px, ${(p.glowY - GLOW_BOX / 2).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
}

function placeSprite(element: HTMLElement, p: GlyphPose | null) {
  if (!p || p.hidden || p.height < 1) {
    element.style.visibility = "hidden";
    return;
  }
  const scale = p.height / GLYPH_IN_RENDER / SPRITE_HEIGHT;
  element.style.visibility = "visible";
  element.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)}) rotate(${p.roll.toFixed(3)}rad)`;
}

/**
 * Whether the browser offers WebGL 2 on a GPU. Software renderers take seconds per glass frame,
 * so they get the render instead. `?software-gl` forces the scene, for headless screenshots.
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
