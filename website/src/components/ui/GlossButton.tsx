import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Size = "small" | "regular" | "large";

const SIZES: Record<Size, string> = {
  small: "h-8 rounded-[7px] px-3 text-[13px]",
  regular: "h-10 rounded-[9px] px-4 text-[14px]",
  large: "h-12 rounded-[11px] px-6 text-[15.5px]",
};

type BaseProps = {
  size?: Size;
  /** `primary` is the glossy Scalar Blue action. Use one per screen. */
  variant?: "primary" | "quiet";
  children: ReactNode;
  className?: string;
};

type GlossLinkProps = BaseProps &
  Omit<ComponentPropsWithoutRef<"a">, "className" | "children"> & { href: string };

/**
 * Scalar's primary action (ScalarProminentButtonStyle): Scalar Blue lit from the top, a fine
 * specular rim and a soft blue shadow. Hover brightens the sheen; pressing settles it.
 */
export function GlossLink({
  href,
  size = "regular",
  variant = "primary",
  className = "",
  children,
  ...rest
}: GlossLinkProps) {
  const look = variant === "primary" ? "gloss-button" : "quiet-button text-ink";
  const classes = `${look} ${SIZES[size]} inline-flex items-center justify-center gap-2 font-semibold tracking-[-0.01em] whitespace-nowrap select-none ${className}`;
  const external = /^https?:\/\//.test(href);

  if (external) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}
