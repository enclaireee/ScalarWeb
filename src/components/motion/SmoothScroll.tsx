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

/**
 * Scrolls the page to `top` with the same glide as the wheel, or natively without it. The glide
 * takes longer the further it goes (0.5–1.2s): a hop to the next window shouldn't take as long
 * as a trip down the page. A demo that plays during the glide can ask for its own `duration`.
 */
export function glideTo(top: number, { duration }: { duration?: number } = {}) {
  const distance = Math.abs(top - window.scrollY);
  const auto = Math.min(1.2, Math.max(0.5, 0.4 + distance / 4000));
  if (instance) instance.scrollTo(top, { duration: duration ?? auto });
  else window.scrollTo({ top, behavior: "smooth" });
}
