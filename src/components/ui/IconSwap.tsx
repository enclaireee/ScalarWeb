import { Icon, type IconName } from "./Icon";

type IconSwapProps = {
  /** Show `to` instead of `from`. */
  on: boolean;
  from: IconName;
  to: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
  /** Classes for the `to` icon alone, e.g. a colour for a confirmation. */
  toClassName?: string;
};

/**
 * Two icons in one place that cross-fade when the state changes: the leaving one shrinks and
 * blurs as the new one grows out of a slight blur, so the eye reads one shape turning into
 * another rather than two icons overlapping. CSS transitions, so a quick second change
 * reverses from where it is. Decorative: the control carries the name.
 */
export function IconSwap({
  on,
  from,
  to,
  size = 18,
  strokeWidth,
  className = "",
  toClassName = "",
}: IconSwapProps) {
  return (
    <span aria-hidden="true" className={`icon-swap ${className}`}>
      <span data-hidden={on || undefined}>
        <Icon name={from} size={size} strokeWidth={strokeWidth} />
      </span>
      <span data-hidden={!on || undefined} className={toClassName}>
        <Icon name={to} size={size} strokeWidth={strokeWidth} />
      </span>
    </span>
  );
}
