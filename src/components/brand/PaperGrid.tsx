type PaperGridProps = {
  className?: string;
};

/**
 * Engineering paper (OnboardingPaper): 20px minor lines with a heavier line every fifth,
 * centred and fading out toward the bottom. Static. Position it inside a relative parent.
 */
export function PaperGrid({ className = "" }: PaperGridProps) {
  return (
    <div
      aria-hidden="true"
      className={`paper-grid pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
