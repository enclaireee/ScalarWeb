import { clamp01, easeInOut, easeOut, easeSine, range } from "@/components/glyph/pose";

/**
 * Choreography of "What's inside" as fractions of the section's scroll distance.
 *
 *   0.00 → 0.14   Opening constellation: monumental title framed by all 5 real windows in 3D.
 *                 Scrolling parts the constellation radially and pulls the camera into Quick Mode.
 *   0.14 → 0.96   Five distinct choreographed camera beats, each with its own entrance, dwell
 *                 micro-choreography (keycap presses, Bode macro zoom, Workbench callouts,
 *                 History parallax specimens, Settings tilt-and-settle), and exit handoff.
 *   0.96 → 1.00   Clean settle so the travelling ƒ launches smoothly toward Statement.
 */
export const T = {
  /** Opening headline & intro drift back in depth and clear out. */
  introOut: [0.025, 0.105],
  /** Non-first constellation windows part radially and clear before Beat 1 arrives. */
  constellationOut: [0.025, 0.125],
  /** Window 0 glides from its constellation perch into centre-stage. */
  openToFirst: [0.035, 0.155],
  /** The travelling ƒ arcs from the opening stand onto Quick Mode's focal anchor. */
  step: [0.04, 0.165],
  /** The floating Liquid Glass Dock rises into reach. */
  dockIn: [0.11, 0.165],
  /** First chapter caption fades in cleanly after the opening title clears. */
  firstCopyIn: [0.115, 0.165],
  /** The 5-beat chapter track (each chapter occupies a 1.0 unit band in raw space). */
  chapters: [0.14, 0.96],
} as const;

/** Continuous chapter cursor in [0, n], where chapter i is centred at i + 0.5. */
export function rawChapterAt(p: number, n: number) {
  return range(p, T.chapters) * n;
}

/**
 * Active chapter index (0 .. n-1) once the opening has cleared, or -1 during the opening
 * constellation.
 */
export function activeChapterAt(p: number, n: number) {
  if (p < T.firstCopyIn[0]) return -1;
  return Math.min(n - 1, Math.max(0, Math.floor(rawChapterAt(p, n))));
}

/**
 * Continuous focus value in [0, n - 1] that holds steady through each beat's dwell and glides
 * smoothly across boundaries — used by the travelling ƒ and Dock active indicator.
 */
export function focusAt(p: number, n: number) {
  if (n < 2) return 0;
  const raw = rawChapterAt(p, n);
  // Centre of beat i is i + 0.5. Between beat i (raw = i + 0.78) and beat i + 1 (raw = i + 1.22)
  // we ease smoothly across the boundary.
  const shifted = raw - 0.5;
  if (shifted <= 0) return 0;
  if (shifted >= n - 1) return n - 1;
  const i = Math.floor(shifted);
  const local = shifted - i; // 0 at beat i centre, 1 at beat i+1 centre
  const edge = 0.28; // hold 28% on each side of centre before travelling
  return i + easeSine(clamp01((local - edge) / (1 - 2 * edge)));
}

/**
 * Per-beat phase signals for chapter `i`:
 *  - `enter`:  0 → 1 as chapter `i` arrives on stage
 *  - `exit`:   0 → 1 as chapter `i` leaves stage (always 0 for the final chapter so it stays visible at end)
 *  - `dwell`:  0 → 1 continuously across the beat's centre-stage action window
 *  - `presence`: 0 → 1 → 0 overall visibility of chapter `i` during the chapter track
 */
export function beatPhase(p: number, i: number, n: number) {
  const raw = rawChapterAt(p, n);
  const d = raw - (i + 0.5); // -0.5 at beat start, 0 at centre, +0.5 at beat end

  // Beat 0 is already on stage from the opening glide, so its enter stays 1 once chapters begin.
  const enter = i === 0 ? 1 : easeOut(clamp01((d + 0.68) / 0.36));
  // Final beat stays settled at the end of the section instead of vanishing into empty space.
  const exit = i === n - 1 ? 0 : easeInOut(clamp01((d - 0.32) / 0.36));
  const dwell = clamp01((d + 0.34) / 0.68);

  const presenceIn = i === 0 ? 1 : clamp01((d + 0.64) / 0.24);
  const presenceOut = i === n - 1 ? 1 : clamp01(1 - (d - 0.38) / 0.26);
  const presence = Math.min(presenceIn, presenceOut);

  return { enter, exit, dwell, presence, d };
}

/** Scroll progress where chapter `i` sits squarely in its sweet spot (used by Dock jumps). */
export function progressOf(i: number, n: number) {
  const [a, b] = T.chapters;
  const span = (b - a) / n;
  // Land at 0.44 inside the beat so callouts & keycap/zoom choreography are right in prime view.
  return a + span * (i + 0.46);
}

/** How far the opening has cleared into the active stage (0 = opening, 1 = stage active). */
export const openProgress = (p: number) => easeInOut(range(p, T.openToFirst));
