import { Icon, type IconName } from "./Icon";

type IconTileProps = {
  name: IconName;
  size?: number;
  className?: string;
};

/**
 * A line icon on a small tile of the app icon's material (ScalarIconTile): sapphire → indigo
 * glass lit from the top left. Corner radius is 22.57% of the size, like the icon squircle.
 */
export function IconTile({ name, size = 32, className = "" }: IconTileProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center icon-tile ${className}`}
      style={{ width: size, height: size }}
    >
      <Icon name={name} size={Math.round(size * 0.56)} />
    </span>
  );
}
