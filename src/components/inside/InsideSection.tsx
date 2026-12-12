import historyShot from "@/assets/screens/history.png";
import quickModeShot from "@/assets/screens/quick-mode.png";
import quickPlotShot from "@/assets/screens/quick-plot.png";
import settingsShot from "@/assets/screens/settings.png";
import workbenchShot from "@/assets/screens/workbench.png";
import Image from "next/image";
import type { CSSProperties } from "react";
import { InsideStage } from "./InsideStage";
import { CaptionText, Pins, type Chapter } from "./parts";

/*
 * README "Features", told with the app's own windows. The screenshots are the Scalar
 * repository's docs/images for v1.1.2 (hero-quick-mode, bode-quick-plot, workbench-showcase,
 * settings-showcase), cut out of their backdrop with the window's own corner radius;
 * history.png is the History pane of workbench-showcase. See SCREENSHOTS.md.
 *
 * Order follows a working session: a line in the Quick Bar, its plot, ⌘ ↩ into the Workbench,
 * the History beside it, and the settings that shape every answer. Each callout points at the
 * pixel it names in its screenshot (x and y are fractions of the image).
 */
const CHAPTERS: Chapter[] = [
  {
    id: "quick-mode",
    name: "Quick Mode",
    tab: "Quick Mode",
    short: "Quick",
    text: "Press ⌥ Space over whatever you’re working in and start typing. The answer shows up as you type, exact first, with the decimal beside it.",
    keys: [{ label: "⌥" }, { label: "Space", span: 2.6 }],
    image: quickModeShot,
    alt: "The Quick Bar solving 2x^2 − 6x + 3 = 0. Below the input, the typeset equation and its two exact roots, (2√3 + 6)/4 and (−2√3 + 6)/4, with a Plot action and the RAD and j toggles.",
    pins: [
      { x: 0.205, y: 0.384, label: "How Scalar read it", side: "right" },
      { x: 0.434, y: 0.6, label: "Exact roots", side: "right" },
      { x: 0.145, y: 0.867, label: "Actions on ⌘ 1–3", side: "right" },
    ],
    width: 0.88,
  },
  {
    id: "plotter",
    name: "Plotter",
    tab: "Plotter",
    short: "Plots",
    text: "Ask for a plot and Scalar reads it for you: roots and extrema on a curve, the −3 dB point on a Bode plot, poles and zeros on their own map.",
    image: quickPlotShot,
    alt: "The Quick Bar with 1 / (1 + s * 4.7k * 100n), simplified to 1 / (47s/100000 + 1), and its Bode magnitude and phase plot marking −3 dB at 339 Hz. Actions: Hide Plot, Pole-Zero and inverse Laplace.",
    pins: [
      { x: 0.225, y: 0.363, label: "Simplified exactly", side: "right", phone: "hidden" },
      { x: 0.467, y: 0.534, label: "The −3 dB point, found", side: "top" },
      { x: 0.72, y: 0.762, label: "Magnitude and phase", side: "top" },
    ],
    width: 0.74,
  },
  {
    id: "workbench",
    name: "The Workbench",
    tab: "Workbench",
    short: "Workbench",
    text: "When one line isn’t enough, ⌘ ↩ opens a scratchpad. Name a value once, change it later, and every line that uses it follows.",
    keys: [{ label: "⌘" }, { label: "↩" }],
    image: workbenchShot,
    alt: "The Workbench with an “RC Filter” sheet: R = 4.7k, C = 100n and fc = 1 / (2πRC) on numbered lines, a Bode plot below, and the Inspector listing the variables, BIBO Stable, a pole at −2127.66, no zeros and a DC gain of 1.",
    pins: [
      { x: 0.195, y: 0.066, label: "Sheets on ⌘ T", side: "bottom" },
      { x: 0.597, y: 0.411, label: "Follows R and C", side: "bottom" },
      { x: 0.705, y: 0.539, label: "Stability, poles, zeros", side: "left" },
    ],
    width: 1,
  },
  {
    id: "history",
    name: "History",
    tab: "History",
    short: "History",
    text: "Everything you’ve worked out is kept. Type a few letters to find the number from an hour ago, then copy it as LaTeX.",
    image: historyShot,
    alt: "The History pane with a search field and past inputs and answers: 4.7k || 10k is 3.197k, 3 + 4j to polar is 5 ∠ 53.13°, d/dx ln(x^2 + 1) is 2x / (x^2 + 1), and the integral of sin(x) from 0 to π is 2.",
    pins: [
      { x: 0.94, y: 0.123, label: "Search every answer", side: "right", phone: "left" },
      { x: 0.66, y: 0.483, label: "⌘ ⇧ C copies LaTeX", side: "right", phone: "left" },
    ],
    width: 1,
  },
  {
    id: "conventions",
    name: "Your conventions",
    tab: "Conventions",
    short: "Settings",
    text: "Tell Scalar how you write once, in the welcome tour: radians or degrees, j or i, SI prefixes and the parallel operator.",
    image: settingsShot,
    alt: "Scalar’s Math & EE settings: angle mode RAD or DEG, imaginary unit j or i, Engineering number format with 6 significant digits, and switches for SI prefixes, the parallel operator and auto-numeric fallback.",
    pins: [
      { x: 0.742, y: 0.233, label: "Radians or degrees", side: "left" },
      { x: 0.712, y: 0.319, label: "j or i", side: "left", phone: "hidden" },
      { x: 0.666, y: 0.736, label: "4.7k, 100n, 22p", side: "top" },
      { x: 0.537, y: 0.815, label: "10k || 10k is 5k", side: "right" },
    ],
    width: 0.8,
  },
];

const TITLE = "What’s inside.";
const INTRO =
  "One small Mac app with a calculator, a symbolic engine and an engineering scratchpad in it. These are its real windows.";

/**
 * Both versions are in the page and CSS shows one: the flight, or (without JavaScript or with
 * Reduce Motion) a still list of the same windows with their callouts. Neither depends on
 * hydration.
 */
export function InsideSection() {
  return (
    <>
      <InsideStage chapters={CHAPTERS} title={TITLE} intro={INTRO} />
      <InsideStill />
    </>
  );
}

function InsideStill() {
  return (
    <section aria-labelledby="features-still-title" className="in-still px-6 py-28 sm:py-40">
      <div className="mx-auto max-w-[1180px]">
        <h2
          id="features-still-title"
          data-reveal
          className="text-[clamp(44px,6vw,84px)] leading-[0.96] font-semibold tracking-[-0.04em] text-ink"
        >
          {TITLE}
        </h2>
        <p
          data-reveal
          style={{ "--i": 1 } as CSSProperties}
          className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]"
        >
          {INTRO}
        </p>
        <ul className="mt-16 flex flex-col gap-20 sm:mt-24 sm:gap-32">
          {CHAPTERS.map((chapter) => (
            <li
              key={chapter.id}
              className="grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16"
            >
              <div data-reveal className="max-w-[44ch]">
                <CaptionText chapter={chapter} headingId={`still-${chapter.id}`} />
              </div>
              <div data-reveal className="in-shot-frame flex justify-center">
                <div
                  data-active=""
                  className="in-shot-window"
                  style={
                    {
                      "--sw": chapter.id === "history" ? 0.36 : chapter.width,
                      "--ratio": chapter.image.height / chapter.image.width,
                      "--radius": 46 / chapter.image.width,
                    } as CSSProperties
                  }
                >
                  <Image
                    src={chapter.image}
                    alt=""
                    sizes="(min-width: 1024px) 760px, 92vw"
                    className="in-shot block h-full w-full"
                  />
                  <Pins pins={chapter.pins} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
