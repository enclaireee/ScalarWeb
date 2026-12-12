import { clamp01, easeSine } from "@/components/glyph/pose";

/*
 * Choreography of the statement, as fractions of the section's scroll distance. One fact at a
 * time holds the stage; between two, the old headline rolls up and away letter by letter while
 * the new one rolls in from below, and the ƒ hops from one full stop to the next.
 */
export const T = {
  /** Scroll progress at which the first fact is centred and the last one is. */
  facts: [0.1, 0.9],
} as const;

/** Share of each fact-to-fact span spent holding still at either end. */
const HOLD = 0.3;

/**
 * Where the visitor is along the facts, without holds: 0 at the first fact's centre, n − 1 at the
 * last's. It runs on past both ends, so the first proof is already under way as the section pins.
 */
export function rawAt(p: number, n: number) {
  const [a, b] = T.facts;
  return ((p - a) / (b - a)) * Math.max(1, n - 1);
}

/** Which fact holds the stage: integers hold, fractions are the change from one to the next. */
export function focusAt(p: number, n: number) {
  if (n < 2) return 0;
  const u = Math.min(n - 1, Math.max(0, rawAt(p, n)));
  const i = Math.min(n - 2, Math.floor(u));
  return i + easeSine((u - i - HOLD) / (1 - 2 * HOLD));
}

/** The scroll progress at which fact `i` is centred. */
export function progressOf(i: number, n: number) {
  const [a, b] = T.facts;
  return a + ((b - a) * i) / Math.max(1, n - 1);
}

/** A fact's own clock: 0 when the visitor is halfway to it, 0.5 at its centre, 1 halfway past. */
export const localAt = (raw: number, i: number) => clamp01(raw - i + 0.5);
