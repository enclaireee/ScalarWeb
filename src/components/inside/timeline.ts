import { clamp01, easeSine, range } from "@/components/glyph/pose";

/* Choreography of What's inside, as fractions of the section's scroll distance. */
export const T = {
  /** The first window is already on the table as the section pins; the last holds at the end. */
  chapters: [0.04, 0.96],
} as const;

/** Share of each chapter-to-chapter span spent holding still at either end. */
const HOLD = 0.2;

/**
 * Which window is in focus: integers hold, fractions are the change from one to the next. Half a
 * cosine between them, so the change never rushes.
 */
export function focusAt(p: number, n: number) {
  if (n < 2) return 0;
  const u = range(p, T.chapters) * (n - 1);
  const i = Math.min(n - 2, Math.floor(u));
  return i + easeSine((u - i - HOLD) / (1 - 2 * HOLD));
}

/** Progress through the chapters without the holds: 0 at the first, n − 1 at the last. */
export const chapterProgress = (p: number, n: number) => range(p, T.chapters) * (n - 1);

/** The scroll progress at which chapter `i` is in focus and still. */
export function progressOf(i: number, n: number) {
  if (n < 2) return T.chapters[0];
  const [a, b] = T.chapters;
  const span = (b - a) / (n - 1);
  return a + span * i + (i === 0 ? 0 : span * HOLD * 0.5);
}

/**
 * A window's place by its distance from focus: the next one rises from below as the current one
 * lifts away, both easing in scale. `y` is a share of the well's height.
 */
export function windowPose(d: number) {
  if (d >= 0) {
    const e = Math.min(d, 1.2);
    return { y: e * 0.16, scale: 1 - e * 0.05, opacity: clamp01(1 - d * 1.15) };
  }
  const e = -d;
  return { y: -e * 0.09, scale: 1 - e * 0.04, opacity: clamp01(1 - e * 1.7) };
}
