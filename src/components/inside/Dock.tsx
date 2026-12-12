"use client";

import { m, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { clamp01, lerp } from "@/components/glyph/pose";
import type { Chapter } from "./parts";

type Span = { left: number; right: number };

/*
 * A Liquid Glass tab bar for the flight. A lens of clear glass sits over the window in focus and
 * magnifies its name. Between two windows the lens stretches like a drop: its leading edge runs
 * ahead and its trailing edge catches up, and it lifts a little while it moves. The lens is a pure
 * function of the flight's focus, so it follows the scroll exactly, both ways. Each name is a
 * button that flies to its window.
 */
export function Dock({
  chapters,
  focus,
  current,
  onSelect,
}: {
  chapters: Chapter[];
  focus: MotionValue<number>;
  current: number;
  onSelect: (index: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const loupeRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const spans = useRef<Span[]>([]);
  const width = useRef(0);

  const place = (f: number) => {
    const lens = lensRef.current;
    const loupe = loupeRef.current;
    const all = spans.current;
    if (!lens || !loupe || all.length === 0) return;
    const last = all.length - 1;
    const g = Math.min(last, Math.max(0, f));
    const i = Math.min(last - 1, Math.floor(g));
    const t = last === 0 ? 0 : g - Math.max(0, i);
    const a = all[Math.max(0, i)]!;
    const b = all[Math.min(last, i + 1)]!;
    // The edge in front runs ahead, the one behind catches up: the lens stretches in between.
    const lead = 1 - Math.pow(1 - t, 2.2);
    const trail = Math.pow(t, 2.2);
    const left = lerp(a.left, b.left, trail);
    const right = lerp(a.right, b.right, lead);
    const lift = 1 + Math.sin(Math.PI * t) * 0.07;
    lens.style.width = `${(right - left).toFixed(2)}px`;
    lens.style.transform = `translate3d(${left.toFixed(2)}px, 0, 0) scale(${lift.toFixed(4)})`;
    loupe.style.clipPath = `inset(0 ${(width.current - right).toFixed(2)}px 0 ${left.toFixed(2)}px round 999px)`;
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      width.current = track.clientWidth;
      spans.current = tabRefs.current.map((tab) =>
        tab
          ? { left: tab.offsetLeft, right: tab.offsetLeft + tab.offsetWidth }
          : { left: 0, right: 0 },
      );
      place(focus.get());
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [focus]);

  useMotionValueEvent(focus, "change", place);

  // The dock rises in as the first window comes forward.
  const shown = useTransform(focus, (f) => clamp01((f + 0.75) / 0.55));
  const rise = useTransform(shown, (s) => `${((1 - s) * 24).toFixed(1)}px`);
  const visibility = useTransform(shown, (s) => (s < 0.01 ? "hidden" : "visible"));

  return (
    <m.div className="in-dock-wrap" style={{ opacity: shown, y: rise, visibility }}>
      <div className="in-dock glass">
        <div ref={trackRef} className="in-dock-track">
          <span ref={lensRef} aria-hidden="true" className="in-lens" />
          <ol aria-label="Windows" className="in-tabs">
            {chapters.map((chapter, index) => (
              <li key={chapter.id}>
                <button
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  aria-current={current === index ? "step" : undefined}
                  onClick={() => onSelect(index)}
                  className="in-tab"
                >
                  <TabLabel chapter={chapter} />
                </button>
              </li>
            ))}
          </ol>
          {/* The names again, larger and in full ink, seen only through the lens. */}
          <span ref={loupeRef} aria-hidden="true" className="in-tabs in-loupe">
            {chapters.map((chapter) => (
              <span key={chapter.id} className="in-tab">
                <TabLabel chapter={chapter} />
              </span>
            ))}
          </span>
        </div>
      </div>
    </m.div>
  );
}

function TabLabel({ chapter }: { chapter: Chapter }) {
  return (
    <span className="in-tab-label">
      <span className="hidden sm:inline">{chapter.tab}</span>
      <span className="sm:hidden">{chapter.short}</span>
    </span>
  );
}
