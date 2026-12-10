import "react";

declare module "react" {
  /** Allows CSS custom properties such as `--i` (reveal stagger) in `style`. */
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
