import { useId } from "react";
import { GLYPH, GLYPH_VIEWBOX } from "@/lib/glyph";

type ScalarMarkProps = {
  /** Glyph height in px; the mark sits centred in a size × size square. */
  size?: number;
  /** Multiplies the stroke weight; small sizes read better slightly heavier. */
  weight?: number;
  /** `molten` fills the strokes with the brand's amber → ember light; `current` uses currentColor. */
  tone?: "molten" | "current";
  className?: string;
};

/** The ƒ alone, flat. Decorative: pair it with visible text. */
export function ScalarMark({
  size = 18,
  weight = 1,
  tone = "current",
  className,
}: ScalarMarkProps) {
  const id = useId().replace(/:/g, "");
  const { x, y, width, height } = GLYPH.bounds;
  const stroke = tone === "molten" ? `url(#${id}-molten)` : "currentColor";

  return (
    <svg
      width={size}
      height={size}
      viewBox={GLYPH_VIEWBOX}
      fill="none"
      stroke={stroke}
      strokeWidth={GLYPH.strokeWidth * weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {tone === "molten" ? (
        <defs>
          <linearGradient
            id={`${id}-molten`}
            x1={x + width}
            y1={y}
            x2={x}
            y2={y + height}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#FFC21A" />
            <stop offset="0.45" stopColor="#FF6A10" />
            <stop offset="1" stopColor="#E8261A" />
          </linearGradient>
        </defs>
      ) : null}
      <path d={GLYPH.stem} />
      <path d={GLYPH.crossbar} />
    </svg>
  );
}
