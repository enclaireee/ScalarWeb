import { clamp01, easeSine, range } from "@/components/glyph/pose";

/*
 * Choreography of What's inside, as fractions of the section's scroll distance.
 *
 * The scene is a flight through panes of glass. The title pane is first (focus −1), then the app's
 * windows in order (focus 0 … n − 1). Each pane holds still in front of the visitor for a while,
 * then flies past the camera as the next one comes forward out of the depth behind it.
 */
export const T = {
  /** The title pane is in place as the section pins; the last window holds at the end. */
  flight: [0.02, 0.97],
} as const;

/** Share of each pane-to-pane span spent holding still at either end. */
const HOLD = 0.28;

/** Number of steps from the title pane to the last window. */
const steps = (n: number) => Math.max(1, n);

/**
 * Which pane is in focus: −1 is the title, 0 … n − 1 the windows. Integers hold, fractions are the
 * flight from one to the next, eased with half a cosine so it never rushes.
 */
export function focusAt(p: number, n: number) {
  const s = steps(n);
  const u = range(p, T.flight) * s;
  const i = Math.min(s - 1, Math.floor(u));
  return i - 1 + easeSine((u - i - HOLD) / (1 - 2 * HOLD));
}

/** The scroll progress at which pane `k` (−1 … n − 1) is in focus and still. */
export function progressOf(k: number, n: number) {
  const s = steps(n);
  const [a, b] = T.flight;
  const u = Math.min(s - HOLD / 2, Math.max(HOLD / 2, k + 1));
  return a + ((b - a) * u) / s;
}

export type PanePose = {
  /** Vertical offset, as a share of the stage's height. */
  y: number;
  scale: number;
  opacity: number;
  /** Depth of field, in px. */
  blur: number;
  /** 1 in focus, darker with distance. */
  brightness: number;
};

/**
 * A pane's place by its distance from focus `d`. Ahead of the camera (d > 0) panes wait in a
 * stack that shrinks and rises toward the horizon, dimmer and softer the further back they are.
 * Behind it (d < 0) a pane has flown past: it swells, drops and dissolves.
 */
export function panePose(d: number): PanePose {
  if (d >= 0) {
    const e = Math.min(d, 3);
    return {
      y: -e * 0.11,
      scale: 1 / (1 + 0.55 * e),
      opacity: e <= 1.6 ? 1 : clamp01(1 - (e - 1.6) / 1.1),
      blur: Math.min(e, 2.2) * 4.5,
      brightness: 1 - Math.min(e, 2) * 0.26,
    };
  }
  const e = -d;
  return {
    y: e * 0.07,
    scale: 1 + e * 0.95,
    opacity: clamp01(1 - e * 1.7),
    blur: e * 16,
    brightness: 1,
  };
}

/** How open a pane's caption is: fully at rest in focus, gone well before the pane moves far. */
export const captionAt = (d: number) => clamp01(1 - Math.abs(d) * 2.4);
