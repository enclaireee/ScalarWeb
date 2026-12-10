"use client";

import { useEffect, useRef, useState } from "react";
import { Keycap, type KeycapSpec } from "@/components/ui/Keycap";
import { Icon } from "@/components/ui/Icon";
import { useInViewport, usePrefersReducedMotion } from "@/components/motion/hooks";

/** The default shortcut as the welcome tour draws it (KeycapSpec.keycaps). */
const OPTION: KeycapSpec = { id: "option", symbol: "⌥", word: "option", width: 78 };
const SPACE: KeycapSpec = { id: "space", word: "space", width: 214 };

type Held = { option: boolean; space: boolean };

function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

/**
 * ⌥ Space on real keycaps. While the section is on screen, pressing the shortcut presses and
 * lights the keys, as it does in the welcome tour. Otherwise the keys press once, by
 * themselves, the first time they scroll into view.
 */
export function HotKeyDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(stageRef, 0.5);
  const reduce = usePrefersReducedMotion();

  const [held, setHeld] = useState<Held>({ option: false, space: false });
  const [done, setDone] = useState(false);
  const demonstrated = useRef(false);

  // Press once by itself on the first scroll into view.
  useEffect(() => {
    if (!inView || reduce || demonstrated.current) return;
    demonstrated.current = true;
    const timers = [
      window.setTimeout(() => setHeld({ option: true, space: false }), 350),
      window.setTimeout(() => setHeld({ option: true, space: true }), 530),
      window.setTimeout(() => setHeld({ option: false, space: false }), 800),
    ];
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      setHeld({ option: false, space: false });
    };
  }, [inView, reduce]);

  // Listen for the real shortcut while the section is on screen.
  useEffect(() => {
    if (!inView) return;

    function onKeyDown(event: KeyboardEvent) {
      if (isEditable(event.target)) return;
      if (event.altKey && event.code === "Space") {
        event.preventDefault();
        setHeld({ option: true, space: true });
        setDone(true);
      } else if (event.key === "Alt") {
        setHeld((current) => ({ ...current, option: true }));
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      if (event.code === "Space") setHeld((current) => ({ ...current, space: false }));
      if (event.key === "Alt") setHeld({ option: false, space: false });
    }

    function release() {
      setHeld({ option: false, space: false });
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", release);
    return () => {
      release();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
    };
  }, [inView]);

  return (
    <div className="flex flex-col items-center">
      <div
        ref={stageRef}
        aria-hidden="true"
        className="flex items-center gap-2.5 [--k:0.76] sm:[--k:1]"
      >
        <Keycap spec={OPTION} pressed={held.option} lit={done || held.option} />
        <span className="text-[15px] font-light text-ink-3">+</span>
        <Keycap spec={SPACE} pressed={held.space} lit={done || held.space} />
      </div>

      <p className="sr-only">The default shortcut is Option Space.</p>

      <div className="mt-8 grid h-5 text-[14px]" aria-live="polite">
        <p
          aria-hidden={done}
          className={`col-start-1 row-start-1 flex items-center justify-center gap-2 text-ink-2 transition-opacity duration-200 ease-out ${done ? "opacity-0" : "opacity-100"}`}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          <span className="pointer-coarse:hidden">Waiting for ⌥ Space</span>
          <span className="hidden pointer-coarse:inline">
            On your Mac, press ⌥ Space in any app
          </span>
        </p>
        {done ? (
          <p className="col-start-1 row-start-1 flex animate-[fade-in_200ms_ease-out_both] items-center justify-center gap-2 text-ink">
            <Icon name="checkCircle" size={17} className="text-green" />
            That’s it. Scalar is one shortcut away.
          </p>
        ) : null}
      </div>
    </div>
  );
}
