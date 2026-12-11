import { clamp01, range } from "@/components/glyph/pose";

/*
 * The shortcuts, pressed by the ƒ. It lands on each combination in turn, the keys go down under
 * it, the action lights up, and it hops on to the next. Fractions of the pinned scroll.
 */

/** When the ƒ lands on each combination. */
export const LANDINGS = [0.04, 0.3, 0.56, 0.82] as const;
/** How long each hop takes, ending at the landing. */
const HOP = 0.16;

/** Which combination the ƒ is on, or between: `t` is how far through the hop from `from`. */
export function hopAt(v: number) {
  for (let i = LANDINGS.length - 1; i > 0; i--) {
    const land = LANDINGS[i]!;
    if (v >= land) return { from: i, to: i, t: 0 };
    if (v > land - HOP) return { from: i - 1, to: i, t: (v - (land - HOP)) / HOP };
  }
  return { from: 0, to: 0, t: 0 };
}

/** How far combination `i`'s keys are pressed: down as the ƒ lands, up as it springs off. */
export function pressAt(i: number, v: number) {
  const land = LANDINGS[i]!;
  const down = range(v, [land, land + 0.025]);
  const up = range(v, [land + 0.09, land + 0.12]);
  return clamp01(down - up);
}

/** How lit combination `i`'s action is: it lights when pressed and stays lit. */
export const litAt = (i: number, v: number) => range(v, [LANDINGS[i]!, LANDINGS[i]! + 0.04]);
