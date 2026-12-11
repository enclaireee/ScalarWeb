import { easeInOut, easeSine, range } from "@/components/glyph/pose";

/* Choreography of What's inside, as fractions of the section's scroll distance. */
export const T = {
  introOut: [0.06, 0.13],
  /** The stack turns from the exploded view to face the visitor… */
  tilt: [0.04, 0.2],
  /** …while the ƒ steps off the top layer onto the first window. */
  step: [0.06, 0.21],
  copyIn: [0.15, 0.21],
  railIn: [0.17, 0.22],
  chapters: [0.22, 0.98],
} as const;

/** Share of each chapter-to-chapter span spent holding still at either end. */
const HOLD = 0.12;

/**
 * Which window is in focus: integers hold, fractions are the camera between two windows. Half a
 * cosine between them, so the camera never rushes: it is always on its way somewhere.
 */
export function focusAt(p: number, n: number) {
  if (n < 2) return 0;
  const u = range(p, T.chapters) * (n - 1);
  const i = Math.min(n - 2, Math.floor(u));
  return i + easeSine((u - i - HOLD) / (1 - 2 * HOLD));
}

/** The scroll progress at which chapter `i` is in focus and still. */
export function progressOf(i: number, n: number) {
  if (n < 2) return T.chapters[0];
  const [a, b] = T.chapters;
  const span = (b - a) / (n - 1);
  return a + span * i + (i === 0 ? 0 : span * HOLD * 0.5);
}

/** How far the stack has turned from the exploded view (0) to facing the camera (1). */
export const tiltAt = (p: number) => easeInOut(range(p, T.tilt));
