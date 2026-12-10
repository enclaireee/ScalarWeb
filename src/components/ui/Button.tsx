import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "action" | "glass";
type Size = "small" | "medium" | "large";

const SIZES: Record<Size, string> = {
  small: "h-8 gap-1.5 px-3.5 text-[13.5px]",
  medium: "h-10 gap-2 px-5 text-[15px]",
  large: "h-[52px] gap-2.5 px-7 text-[16.5px]",
};

const VARIANTS: Record<Variant, string> = {
  action: "action-button font-semibold",
  glass: "glass quiet-button relative font-medium",
};

type ButtonLinkProps = Omit<ComponentProps<"a">, "className"> & {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

/**
 * A capsule link. `action` is the graphite primary (white at night); `glass` is clear Liquid
 * Glass. Internal paths use next/link.
 */
export function ButtonLink({
  href,
  variant = "action",
  size = "medium",
  className = "",
  children,
  ...rest
}: ButtonLinkProps) {
  const classes = `inline-flex shrink-0 items-center justify-center rounded-full whitespace-nowrap ${SIZES[size]} ${VARIANTS[variant]} ${className}`;
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} {...rest}>
      {children}
    </a>
  );
}
