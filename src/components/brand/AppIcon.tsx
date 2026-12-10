import Image from "next/image";
import iconDark from "@/assets/brand/scalar-icon-dark.png";
import iconLight from "@/assets/brand/scalar-icon-light.png";

type AppIconProps = {
  size: number;
  /** Accessible name; omit when the icon sits next to the word "Scalar". */
  label?: string;
  priority?: boolean;
  className?: string;
};

/**
 * Scalar's app icon: the molten glass ƒ rendered in WebGL (brand/render), on porcelain by day
 * and graphite by night. Both renders are in the page; the theme shows one.
 */
export function AppIcon({ size, label, priority = false, className = "" }: AppIconProps) {
  const alt = label ?? "";
  const common = { width: size, height: size, sizes: `${size}px`, priority, alt } as const;
  return (
    <span
      className={`relative inline-block shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <Image {...common} src={iconLight} alt="" className="block dark:hidden" />
      <Image {...common} src={iconDark} alt="" className="hidden dark:block" />
    </span>
  );
}
