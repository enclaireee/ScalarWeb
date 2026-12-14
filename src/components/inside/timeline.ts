import { easeSine } from "@/components/glyph/pose";

/*
 * What's inside scrolls freely: the visitor reads down a list of the app's parts while a drawing
 * of the window in question stays beside them. The window changes when the line through the
 * middle of the viewport crosses from one part into the next (see InsideParts), and the ƒ hops
 * from window to window across that same line.
 */

/** Share of the viewport's height the ƒ spends hopping from one window to the next. */
export const HOP = 0.3;

/**
 * Which window the ƒ is on, for the line through the middle of the viewport at document
 * position `line`. `bounds` are the boundaries between consecutive parts. Integers rest on a
 * window; fractions are a hop, centred on the boundary and eased with half a cosine.
 */
export function focusAt(line: number, bounds: number[], span: number) {
  for (let k = 0; k < bounds.length; k++) {
    const t = (line - (bounds[k]! - span / 2)) / span;
    if (t < 1) return k + easeSine(t);
  }
  return bounds.length;
}
