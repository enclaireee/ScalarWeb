import type { ComponentPropsWithoutRef, ElementType } from "react";

type RaisedProps<T extends ElementType> = {
  as?: T;
  /** `low` for groups and inline cards, `medium` for hero cards and demos. */
  elevation?: "low" | "medium";
  selected?: boolean;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

/**
 * A surface raised off the canvas (scalarRaised): lit from above with a specular top rim and a
 * midnight-tinted shadow. Selection draws an accent border and lifts the shadow into blue.
 */
export function Raised<T extends ElementType = "div">({
  as,
  elevation = "medium",
  selected = false,
  className,
  ...rest
}: RaisedProps<T>) {
  const Component: ElementType = as ?? "div";
  const depth = elevation === "low" ? "raised-low" : "raised";
  return (
    <Component
      className={`${depth} ${selected ? "raised-selected" : ""} ${className ?? ""}`}
      {...rest}
    />
  );
}
