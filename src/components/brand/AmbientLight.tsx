type AmbientLightProps = {
  className?: string;
};

/**
 * A faint, static wash of Scalar Blue from the top left with a slightly deeper floor, so a flat
 * canvas reads as lit from above (ScalarAmbientLight). Position it inside a relative parent.
 */
export function AmbientLight({ className = "" }: AmbientLightProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ambient-light ${className}`}
    />
  );
}
