import type { ComponentPropsWithoutRef, ElementType } from "react";

type WellProps<T extends ElementType> = {
  as?: T;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

/** A recessed well inside a raised surface (scalarWell), shaded along its top edge. */
export function Well<T extends ElementType = "div">({ as, className, ...rest }: WellProps<T>) {
  const Component: ElementType = as ?? "div";
  return <Component className={`well ${className ?? ""}`} {...rest} />;
}
