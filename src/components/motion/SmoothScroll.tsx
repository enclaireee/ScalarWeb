"use client";

import Lenis from "lenis";
import { cancelFrame, frame, type FrameData } from "motion/react";
import { useEffect } from "react";
import { usePrefersReducedMotion } from "./hooks";

let instance: Lenis | null = null;

/**
 * Glides wheel scrolling. A mouse wheel moves the page in 100px steps, and every scroll scene
 * on the home page is bound to scroll position, so each notch made the scenes jump a step in
 * one frame. Lenis eases the page toward the wheel's target instead, so the scenes it drives
 * move continuously. It runs on Motion's frame loop, so the scroll position and the transforms
 * it drives update in the same frame. Touch scrolling stays native (it is already smooth), and
 * Reduce Motion turns it off.
 */
export function SmoothScroll() {
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      stopInertiaOnNavigate: true,
      autoRaf: false,
    });
    instance = lenis;
    const tick = ({ timestamp }: FrameData) => lenis.raf(timestamp);
    frame.update(tick, true);
    return () => {
      cancelFrame(tick);
      lenis.destroy();
      if (instance === lenis) instance = null;
    };
  }, [reduce]);

  return null;
}

/** Scrolls the page to `top` with the same glide as the wheel, or natively without it. */
export function glideTo(top: number) {
  if (instance) instance.scrollTo(top, { duration: 1.4 });
  else window.scrollTo({ top, behavior: "smooth" });
}
