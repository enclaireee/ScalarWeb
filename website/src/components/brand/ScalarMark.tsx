import { GLYPH, GLYPH_VIEWBOX } from "@/lib/glyph";

type ScalarMarkProps = {
  /** Glyph height in px; the mark sits centred in a size × size square. */
  size?: number;
  /** Multiplies the icon's stroke weight; small sizes read better slightly heavier. */
  weight?: number;
  className?: string;
};

/** The ƒ alone, tinted by `currentColor`. Decorative: pair it with visible text. */
export function ScalarMark({ size = 18, weight = 1, className }: ScalarMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={GLYPH_VIEWBOX}
      fill="none"
      stroke="currentColor"
      strokeWidth={GLYPH.strokeWidth * weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={GLYPH.stem} />
      <path d={GLYPH.crossbar} />
    </svg>
  );
}
