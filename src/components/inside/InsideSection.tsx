import historyShot from "@/assets/screens/history.png";
import quickModeShot from "@/assets/screens/quick-mode.png";
import quickPlotShot from "@/assets/screens/quick-plot.png";
import settingsShot from "@/assets/screens/settings.png";
import workbenchShot from "@/assets/screens/workbench.png";
import { InsideParts } from "./InsideParts";
import type { Chapter } from "./parts";

/*
 * README "Features", told with the app's own windows. The screenshots are the Scalar
 * repository's docs/images for v1.1.2 (hero-quick-mode, bode-quick-plot, workbench-showcase,
 * settings-showcase), cut out of their backdrop with the window's own corner radius;
 * history.png is the History pane of workbench-showcase. See SCREENSHOTS.md. They are 2×.
 *
 * Order follows a working session: a line in the Quick Bar, its plot, ⌘ ↩ into the Workbench,
 * the History beside it, and the settings that shape every answer. Each note is numbered on its
 * window at the pixel it names (x and y are fractions of the screenshot), like the balloons on
 * an engineering drawing.
 */
const CHAPTERS: Chapter[] = [
  {
    id: "quick-mode",
    name: "Quick Mode",
    text: "Press ⌥ Space over whatever you’re working in and start typing. The answer shows up as you type, exact first, with the decimal beside it.",
    keys: [{ label: "⌥" }, { label: "Space", span: 2.6 }],
    image: quickModeShot,
    alt: "The Quick Bar solving 2x^2 − 6x + 3 = 0. Below the input, the typeset equation and its two exact roots, (2√3 + 6)/4 and (−2√3 + 6)/4, with a Plot action and the RAD and j toggles.",
    pins: [
      { x: 0.205, y: 0.384, label: "How Scalar read it" },
      { x: 0.434, y: 0.6, label: "Exact roots" },
      { x: 0.145, y: 0.867, label: "Actions on ⌘ 1–3" },
    ],
  },
  {
    id: "plotter",
    name: "Plotter",
    text: "Ask for a plot and Scalar reads it for you: roots and extrema on a curve, the −3 dB point on a Bode plot, poles and zeros on their own map.",
    image: quickPlotShot,
    alt: "The Quick Bar with 1 / (1 + s * 4.7k * 100n), simplified to 1 / (47s/100000 + 1), and its Bode magnitude and phase plot marking −3 dB at 339 Hz. Actions: Hide Plot, Pole-Zero and inverse Laplace.",
    pins: [
      { x: 0.225, y: 0.363, label: "Simplified exactly" },
      { x: 0.467, y: 0.534, label: "The −3 dB point, found" },
      { x: 0.72, y: 0.762, label: "Magnitude and phase" },
    ],
  },
  {
    id: "workbench",
    name: "The Workbench",
    text: "When one line isn’t enough, ⌘ ↩ opens a scratchpad. Name a value once, change it later, and every line that uses it follows.",
    keys: [{ label: "⌘" }, { label: "↩" }],
    image: workbenchShot,
    alt: "The Workbench with an “RC Filter” sheet: R = 4.7k, C = 100n and fc = 1 / (2πRC) on numbered lines, a Bode plot below, and the Inspector listing the variables, BIBO Stable, a pole at −2127.66, no zeros and a DC gain of 1.",
    pins: [
      { x: 0.195, y: 0.066, label: "Sheets on ⌘ T" },
      { x: 0.597, y: 0.411, label: "Follows R and C" },
      { x: 0.705, y: 0.539, label: "Stability, poles, zeros" },
    ],
  },
  {
    id: "history",
    name: "History",
    text: "Everything you’ve worked out is kept. Type a few letters to find the number from an hour ago, then copy it as LaTeX.",
    image: historyShot,
    alt: "The History pane with a search field and past inputs and answers: 4.7k || 10k is 3.197k, 3 + 4j to polar is 5 ∠ 53.13°, d/dx ln(x^2 + 1) is 2x / (x^2 + 1), and the integral of sin(x) from 0 to π is 2.",
    pins: [
      { x: 0.94, y: 0.123, label: "Search every answer" },
      { x: 0.66, y: 0.483, label: "⌘ ⇧ C copies LaTeX" },
    ],
  },
  {
    id: "conventions",
    name: "Your conventions",
    text: "Tell Scalar how you write once, in the welcome tour: radians or degrees, j or i, SI prefixes and the parallel operator.",
    image: settingsShot,
    alt: "Scalar’s Math & EE settings: angle mode RAD or DEG, imaginary unit j or i, Engineering number format with 6 significant digits, and switches for SI prefixes, the parallel operator and auto-numeric fallback.",
    pins: [
      { x: 0.742, y: 0.233, label: "Radians or degrees" },
      { x: 0.712, y: 0.319, label: "j or i" },
      { x: 0.666, y: 0.736, label: "4.7k, 100n, 22p" },
      { x: 0.537, y: 0.815, label: "10k || 10k is 5k" },
    ],
  },
];

const TITLE = "What’s inside.";
const INTRO =
  "One small Mac app with a calculator, a symbolic engine and an engineering scratchpad in it. These are its real windows.";

export function InsideSection() {
  return <InsideParts chapters={CHAPTERS} title={TITLE} intro={INTRO} />;
}
