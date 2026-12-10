"use client";

import { m, useReducedMotion } from "motion/react";

export type KeycapSpec = {
  id: string;
  /** Modifier symbol shown top-right, e.g. ⌥. Empty for the main key. */
  symbol?: string;
  /** Word shown bottom-left for modifiers, centred at the bottom for wide keys. */
  word: string;
  /** Width in px at full size. */
  width: number;
};

type KeycapProps = {
  spec: KeycapSpec;
  pressed?: boolean;
  lit?: boolean;
};

/** Travel of the face onto its base, in px (OnboardingKeycap). */
const TRAVEL = 4;
/** Spring matching SwiftUI's .spring(response: 0.16, dampingFraction: 0.7). */
const PRESS_SPRING = { type: "spring", stiffness: 1540, damping: 55, mass: 1 } as const;

/**
 * A keyboard key with real travel: the face drops onto its base while held. Once the shortcut
 * has worked, the legend and edge take the accent colour. Sizes scale with `--k` on a parent.
 * Only transform and opacity animate.
 */
export function Keycap({ spec, pressed = false, lit = false }: KeycapProps) {
  const reduce = useReducedMotion();
  const fade = { duration: reduce ? 0.15 : 0.25, ease: "easeOut" } as const;
  const isModifier = Boolean(spec.symbol);

  return (
    <span
      className="relative block"
      style={{
        width: `calc(${spec.width}px * var(--k, 1))`,
        height: `calc(60px * var(--k, 1) + ${TRAVEL}px)`,
      }}
    >
      {/* Shadows, crossfaded */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 rounded-[10px]"
        style={{
          height: "calc(60px * var(--k, 1) + 4px)",
          boxShadow: "0 5px 14px var(--key-shadow)",
        }}
      />
      <m.span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 rounded-[10px]"
        style={{
          height: "calc(60px * var(--k, 1) + 4px)",
          boxShadow: "0 5px 20px var(--selected-glow)",
        }}
        initial={false}
        animate={{ opacity: lit ? 1 : 0 }}
        transition={fade}
      />

      {/* Base: the part of the key you only see below the face */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 rounded-[10px] bg-[var(--key-base)]"
        style={{ top: TRAVEL, height: "calc(60px * var(--k, 1))" }}
      />

      {/* Face */}
      <m.span
        className="absolute inset-x-0 top-0 block overflow-hidden rounded-[10px]"
        style={{
          height: "calc(60px * var(--k, 1))",
          background: "linear-gradient(to bottom, var(--key-face-top), var(--key-face-bottom))",
          boxShadow: "inset 0 0 0 0.5px var(--key-edge), inset 0 1px 0 var(--rim)",
        }}
        initial={false}
        animate={{ y: pressed ? TRAVEL - 0.5 : 0 }}
        transition={reduce ? { duration: 0 } : PRESS_SPRING}
      >
        <m.span
          aria-hidden="true"
          className="absolute inset-0 rounded-[10px]"
          style={{
            background: "var(--key-lit-wash)",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 75%, transparent)",
          }}
          initial={false}
          animate={{ opacity: lit ? 1 : 0 }}
          transition={fade}
        />
        <Legend spec={spec} isModifier={isModifier} color="var(--key-legend)" />
        <m.span
          aria-hidden="true"
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: lit ? 1 : 0 }}
          transition={fade}
        >
          <Legend spec={spec} isModifier={isModifier} color="var(--accent-text)" />
        </m.span>
      </m.span>
    </span>
  );
}

function Legend({
  spec,
  isModifier,
  color,
}: {
  spec: KeycapSpec;
  isModifier: boolean;
  color: string;
}) {
  if (isModifier) {
    return (
      <span
        className="absolute inset-0 flex flex-col justify-between"
        style={{
          color,
          padding: "calc(8px * var(--k, 1)) calc(10px * var(--k, 1))",
        }}
      >
        <span className="self-end leading-none" style={{ fontSize: "calc(15px * var(--k, 1))" }}>
          {spec.symbol}
        </span>
        <span
          className="leading-none font-medium"
          style={{ fontSize: "calc(10.5px * var(--k, 1))" }}
        >
          {spec.word}
        </span>
      </span>
    );
  }
  return (
    <span
      className="absolute inset-0 flex items-end justify-center font-medium"
      style={{
        color,
        paddingBottom: "calc(9px * var(--k, 1))",
        fontSize: "calc(11px * var(--k, 1))",
      }}
    >
      {spec.word}
    </span>
  );
}
