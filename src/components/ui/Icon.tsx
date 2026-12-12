import type { ReactNode } from "react";

/**
 * Line icons drawn for this site on a 24px grid in the spirit of SF Symbols (1.75px strokes,
 * round caps). Decorative by default; give them meaning through adjacent text.
 */
const PATHS = {
  download: (
    <>
      <path d="M12 4v10.5" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M5 16.5v1.75A1.75 1.75 0 0 0 6.75 20h10.5A1.75 1.75 0 0 0 19 18.25V16.5" />
    </>
  ),
  star: (
    <path d="m12 4.2 2.35 4.77 5.26.77-3.8 3.71.9 5.24L12 16.21l-4.71 2.48.9-5.24-3.8-3.71 5.26-.77z" />
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.75" />
      <path d="M12 3.5v1.75M12 18.75v1.75M3.5 12h1.75M18.75 12h1.75M5.99 5.99l1.24 1.24M16.77 16.77l1.24 1.24M5.99 18.01l1.24-1.24M16.77 7.23l1.24-1.24" />
    </>
  ),
  moon: <path d="M19 14.2A7.5 7.5 0 0 1 9.8 5a7.5 7.5 0 1 0 9.2 9.2Z" />,
  display: (
    <>
      <rect x="3.5" y="4.5" width="17" height="11.5" rx="2" />
      <path d="M9 20h6M12 16v4" />
    </>
  ),
  chart: (
    <>
      <path d="M4 4.5v15h16" />
      <path d="m7 15 3.5-4.5 3 2.5L19 7" />
    </>
  ),
  waveform: <path d="M3 12h3.5l2-5 3.5 10 2.5-7 1.5 2H21" />,
  scope: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 2.75v4M12 17.25v4M2.75 12h4M17.25 12h4" />
    </>
  ),
  uturn: (
    <>
      <path d="M9 14 4.5 9.5 9 5" />
      <path d="M4.5 9.5H14a5 5 0 0 1 0 10h-3" />
    </>
  ),
  clear: (
    <>
      <circle cx="12" cy="12" r="8.25" fill="currentColor" stroke="none" />
      <path d="m9.25 9.25 5.5 5.5m0-5.5-5.5 5.5" stroke="var(--canvas)" strokeWidth="1.9" />
    </>
  ),
  expand: (
    <>
      <path d="M5 10V5h5M5 5l5.5 5.5" />
      <path d="M19 14v5h-5M19 19l-5.5-5.5" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.25A1.75 1.75 0 0 0 13.75 4.5h-7.5A1.75 1.75 0 0 0 4.5 6.25v7.5a1.75 1.75 0 0 0 1.75 1.75H8.5" />
    </>
  ),
  check: <path d="m5.5 12.5 4 4 9-9.5" />,
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="8.75" fill="currentColor" stroke="none" />
      <path d="m8.25 12.25 2.5 2.5 5-5.25" stroke="#fff" strokeWidth="2" />
    </>
  ),
  option: (
    <>
      <path d="M3.5 6.5h4.75l7.5 11h4.75" />
      <path d="M14.5 6.5h6" />
    </>
  ),
  scratchpad: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
      <path d="M8 8.5h.01M8 12h.01M8 15.5h.01" strokeWidth="2.4" />
      <path d="M11 8.5h5.5M11 12h5.5M11 15.5h3.5" />
    </>
  ),
  inspector: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M14.5 4.5v15M16.75 8.5h1.5M16.75 11.5h1.5" />
    </>
  ),
  history: (
    <>
      <path d="M4.6 13.4A7.5 7.5 0 1 0 6 7.2" />
      <path d="M4.5 4.5v3.5H8" />
      <path d="M12 8.5V12l2.5 2" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="17" r="2" />
    </>
  ),
  offline: (
    <>
      <path d="M2.5 9.4a14 14 0 0 1 4.2-2.6M10 6.1a14 14 0 0 1 11.5 3.3" />
      <path d="M5.6 12.6a9.5 9.5 0 0 1 3.9-2.2M14.2 10.3a9.5 9.5 0 0 1 4.2 2.3" />
      <path d="M8.9 15.8a4.8 4.8 0 0 1 6.2 0" />
      <path d="M12 19.25h.01" strokeWidth="2.4" />
      <path d="m3.5 3.5 17 17" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M5 19.5c.9-3.4 3.7-5.25 7-5.25s6.1 1.85 7 5.25" />
    </>
  ),
  chip: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
    </>
  ),
  feather: (
    <>
      <path d="M19.5 4.5c-6.5 0-11.5 4.5-12 12v3" />
      <path d="M7.75 15.5c4.75 0 8.75-2.5 11.75-11" />
      <path d="M10.5 11.5h5" />
    </>
  ),
  license: (
    <>
      <path d="M6.5 3.5h7.75L18.5 7.75V19a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5" />
    </>
  ),
  update: (
    <>
      <path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3M4.5 12a7.5 7.5 0 0 1 12.8-5.3" />
      <path d="M17.5 3.5v3.25h-3.25M6.5 20.5v-3.25h3.25" />
    </>
  ),
  wifi: (
    <>
      <path d="M4.25 9.75a11 11 0 0 1 15.5 0" />
      <path d="M7.1 12.75a7 7 0 0 1 9.8 0" />
      <path d="M9.95 15.75a2.9 2.9 0 0 1 4.1 0" />
      <circle cx="12" cy="18.6" r="1.05" fill="currentColor" stroke="none" />
    </>
  ),
  pause: <path d="M9 6.5v11M15 6.5v11" strokeWidth="2.25" />,
  play: <path d="M8.5 6.25v11.5l9-5.75z" fill="currentColor" />,
  share: (
    <>
      <path d="M12 3.75v10.5M8 7.5l4-3.75 4 3.75" />
      <path d="M8 10.5H6.75A1.75 1.75 0 0 0 5 12.25v6A1.75 1.75 0 0 0 6.75 20h10.5A1.75 1.75 0 0 0 19 18.25v-6a1.75 1.75 0 0 0-1.75-1.75H16" />
    </>
  ),
  menu: <path d="M4.5 8h15M4.5 16h15" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrowRight: <path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5" />,
  external: (
    <>
      <path d="M9.5 5H6.75A1.75 1.75 0 0 0 5 6.75v10.5A1.75 1.75 0 0 0 6.75 19h10.5A1.75 1.75 0 0 0 19 17.25V14.5" />
      <path d="M13 5h6v6M19 5l-8 8" />
    </>
  ),
  terminal: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="m7.5 9.5 3 2.5-3 2.5M12.5 15h4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5 6v5.5c0 4.25 2.9 7.6 7 9 4.1-1.4 7-4.75 7-9V6z" />
      <path d="m9 12 2.25 2.25L15.5 10" />
    </>
  ),
  disk: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="3" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 12h.01" strokeWidth="2.4" />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2.5a9.5 9.5 0 0 0-3 18.52c.48.09.65-.2.65-.46v-1.6c-2.64.57-3.2-1.27-3.2-1.27-.43-1.1-1.06-1.4-1.06-1.4-.86-.58.07-.57.07-.57.95.07 1.45.98 1.45.98.85 1.45 2.22 1.03 2.76.79.09-.61.33-1.03.6-1.27-2.1-.24-4.32-1.05-4.32-4.7 0-1.03.37-1.88.98-2.54-.1-.24-.43-1.21.09-2.52 0 0 .8-.26 2.62.97a9.1 9.1 0 0 1 4.77 0c1.81-1.23 2.61-.97 2.61-.97.52 1.31.19 2.28.1 2.52.61.66.97 1.51.97 2.54 0 3.66-2.22 4.46-4.34 4.7.34.29.65.87.65 1.76v2.6c0 .26.17.56.66.46A9.5 9.5 0 0 0 12 2.5Z"
    />
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
};

export function Icon({ name, size = 18, className, strokeWidth = 1.75 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
