import { clamp01, easeInOut, easeOut, range } from "@/components/glyph/pose";

/**
 * Choreography for the minimalist Statement chamber ("Why Scalar").
 * Each of the 4 truths occupies one dedicated band across [0.02, 0.98] of a 420svh pinned stage:
 *   - Enters out of deep Z-space (scale 0.78 → 1.0, rising softly)
 *   - Holds rock-solid in the focal plane while the sentence beneath illuminates word-by-word
 *   - Rushes forward past the camera (scale 1.0 → 1.32) as the next truth emerges behind it
 */
export const T = {
  track: [0.02, 0.98],
} as const;

/** Continuous beat position in [0, n], where beat `i` is centred at `i + 0.5`. */
export function statementCursorAt(p: number, n: number) {
  return range(p, T.track) * n;
}

/**
 * Per-beat motion values for statement `i` (0 .. n-1):
 *  - `d`: signed distance from beat centre (-0.5 at band start, 0 at centre, +0.5 at band end)
 *  - `enter`: 0 → 1 approaching focal plane
 *  - `exit`: 0 → 1 rushing forward past the camera (stays 0 for final beat so it settles cleanly)
 *  - `scrub`: 0 → 1 word-by-word illumination progress across the focal dwell
 *  - `opacity`: crisp non-overlapping visibility so two headlines never collide mid-air
 */
export function statementBeat(p: number, i: number, n: number) {
  const raw = statementCursorAt(p, n);
  const d = raw - (i + 0.5);

  const enter = i === 0 ? 1 : easeOut(clamp01((d + 0.54) / 0.34));
  const exit = i === n - 1 ? 0 : easeInOut(clamp01((d - 0.24) / 0.32));

  // Word-by-word illumination completes right as the beat settles at focal centre (d = +0.08).
  const scrub = clamp01((d + 0.34) / 0.42);

  // Tight non-overlapping opacity window so outgoing words clear before incoming arrive.
  const inO = i === 0 ? 1 : clamp01((d + 0.48) / 0.22);
  const outO = i === n - 1 ? 1 : clamp01(1 - (d - 0.28) / 0.2);
  const opacity = Math.min(inO, outO);

  return { d, enter, exit, scrub, opacity };
}

/** Active statement index (0 .. n-1). */
export function statementActiveAt(p: number, n: number) {
  return Math.min(n - 1, Math.max(0, Math.floor(statementCursorAt(p, n))));
}

/** Scroll progress where statement `i` sits cleanly in focus with every word illuminated. */
export function statementProgressOf(i: number, n: number) {
  const [a, b] = T.track;
  const span = (b - a) / n;
  return a + span * (i + 0.6);
}

/**
 * Continuous focus in [0, n - 1] with calm holds at each integer beat — drives the 3D ƒ's
 * sculptural pendulum arc, turn, and physical scale shift (notably shrinking to a featherweight
 * gem on beat 2, "Under 15 MB.").
 */
export function statementGlyphFocus(p: number, n: number) {
  if (n < 2) return 0;
  const shifted = statementCursorAt(p, n) - 0.5;
  if (shifted <= 0) return 0;
  if (shifted >= n - 1) return n - 1;
  const i = Math.floor(shifted);
  const local = shifted - i;
  const hold = 0.26;
  return i + easeInOut(clamp01((local - hold) / (1 - 2 * hold)));
}
