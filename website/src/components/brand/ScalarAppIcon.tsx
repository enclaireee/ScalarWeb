import { useId } from "react";
import { GLYPH } from "@/lib/glyph";

type ScalarAppIconProps = {
  size?: number;
  /** Write the ƒ once (stem, then crossbar), as in the welcome tour. Pure CSS: no JS needed. */
  draw?: boolean;
  /** Accessible name; omit when the icon sits next to the word "Scalar". */
  label?: string;
  className?: string;
};

/**
 * Scalar's app icon rebuilt in vectors from docs/brand/app-icon.svg: the sapphire → indigo →
 * midnight squircle, a periwinkle lift at the top left, a hairline specular rim and the white ƒ.
 */
export function ScalarAppIcon({ size = 64, draw = false, label, className }: ScalarAppIconProps) {
  const id = useId().replace(/:/g, "");
  const { x, y, size: s, radius } = GLYPH.tile;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`${x} ${y} ${s} ${s}`}
      className={[draw ? "icon-draw" : "", className].filter(Boolean).join(" ")}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient
          id={`${id}-bg`}
          x1="160"
          y1="100"
          x2="864"
          y2="924"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#3E56BA" />
          <stop offset="0.52" stopColor="#273680" />
          <stop offset="1" stopColor="#171D52" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="30%" cy="22%" r="65%">
          <stop offset="0" stopColor="#7B96FF" stopOpacity="0.22" />
          <stop offset="1" stopColor="#7B96FF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.02" />
        </linearGradient>
        <filter id={`${id}-mark`} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#090E2B" floodOpacity="0.26" />
        </filter>
      </defs>

      <rect x={x} y={y} width={s} height={s} rx={radius} fill={`url(#${id}-bg)`} />
      <rect x={x} y={y} width={s} height={s} rx={radius} fill={`url(#${id}-glow)`} />
      <rect
        x={x + 1.5}
        y={y + 1.5}
        width={s - 3}
        height={s - 3}
        rx={radius - 1.5}
        fill="none"
        stroke={`url(#${id}-rim)`}
        strokeWidth="3"
      />

      <g
        filter={`url(#${id}-mark)`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={GLYPH.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="glyph-stem" d={GLYPH.stem} pathLength={1} />
        <path className="glyph-bar" d={GLYPH.crossbar} pathLength={1} />
      </g>
    </svg>
  );
}
