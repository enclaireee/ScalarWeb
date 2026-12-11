/* Scroll choreography of the Workbench, as fractions of the section's scroll distance. */
export const T = {
  enter: [0, 0.12],
  lines: [0.07, 0.1, 0.13, 0.16],
  /** The ƒ arrives at the start of the magnitude curve… */
  land: 0.16,
  /** …draws it with the tip of its tail… */
  magnitude: [0.19, 0.35],
  phase: [0.24, 0.41],
  /** …then slides back along it to the −3 dB point, where the marker appears under it. */
  seek: [0.35, 0.42],
  marker: [0.4, 0.45],
  caption1: [0, 0.06, 0.44, 0.49],
  caption2: [0.5, 0.55],
  /** Select the value, type the new one, let the plot (and the ƒ on it) follow. */
  edits: [
    { select: 0.53, swap: 0.565, settle: 0.64 },
    { select: 0.71, swap: 0.745, settle: 0.82 },
  ],
  /** The ƒ leaves for What's inside. */
  leave: 0.9,
} as const;

/* Plot geometry, in SVG units. 10 Hz to 100 kHz; magnitude +6…−62 dB; phase +8…−98°. */
export const W = 560;
export const MAG = { top: 0, height: 172, max: 6, min: -62 };
export const PHASE = { top: 204, height: 96, max: 8, min: -98 };
export const H = PHASE.top + PHASE.height;
export const DECADES = { from: 1, to: 5 };

export const xAt = (logF: number) => ((logF - DECADES.from) / (DECADES.to - DECADES.from)) * W;
export const magY = (db: number) => MAG.top + ((MAG.max - db) / (MAG.max - MAG.min)) * MAG.height;
export const phaseY = (deg: number) =>
  PHASE.top + ((PHASE.max - deg) / (PHASE.max - PHASE.min)) * PHASE.height;

/** The arc length along a path (x rises along it) where it reaches `x`. */
export function lengthAtX(path: SVGPathElement, x: number) {
  const total = path.getTotalLength();
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).x < x) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
