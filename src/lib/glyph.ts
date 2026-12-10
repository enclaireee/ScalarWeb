/**
 * The ƒ mark from docs/brand/app-icon.svg (and ScalarGlyph in ScalarBrand.swift), in icon units
 * on the 1024pt canvas. Always drawn as two rounded strokes, never from a font glyph.
 */
export const GLYPH = {
  stem: "M 642 322 C 618 272 554 274 536 334 C 520 388 504 590 488 688 C 474 752 416 758 384 712",
  crossbar: "M 432 472 L 598 472",
  strokeWidth: 58,
  /** Bounds of the stroked glyph. */
  bounds: { x: 355, y: 257.6, width: 316, height: 513.4 },
  /** The icon squircle. */
  tile: { x: 100, y: 100, size: 824, radius: 186 },
} as const;

/** A square viewBox centred on the glyph whose side equals the glyph's height. */
export const GLYPH_VIEWBOX = (() => {
  const { x, y, width, height } = GLYPH.bounds;
  const cx = x + width / 2;
  return `${cx - height / 2} ${y} ${height} ${height}`;
})();
