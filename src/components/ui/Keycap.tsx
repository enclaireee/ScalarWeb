import type { CSSProperties, ReactNode } from "react";

type KeycapProps = {
  children: ReactNode;
  /** Width in key units (1 = a square key). */
  span?: number;
  /** Font size of the legend in px; the key scales with it. */
  size?: number;
  /** 0 at rest, 1 fully pressed. Can be driven by a CSS variable from a parent instead. */
  press?: number;
  className?: string;
  style?: CSSProperties;
};

/** A glass-topped Mac key. Decorative: give it meaning through adjacent text. */
export function Keycap({
  children,
  span = 1,
  size = 14,
  press,
  className = "",
  style,
}: KeycapProps) {
  return (
    <kbd
      className={`keycap font-system font-medium ${className}`}
      style={{
        fontSize: size,
        height: "2.5em",
        minWidth: `${2.5 * span}em`,
        padding: "0 0.7em",
        ...(press === undefined ? {} : { "--press": press }),
        ...style,
      }}
    >
      {children}
    </kbd>
  );
}
