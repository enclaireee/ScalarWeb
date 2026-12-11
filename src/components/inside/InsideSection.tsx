import historyShot from "@/assets/screens/history.png";
import quickModeShot from "@/assets/screens/quick-mode.png";
import quickPlotShot from "@/assets/screens/quick-plot.png";
import settingsShot from "@/assets/screens/settings.png";
import workbenchShot from "@/assets/screens/workbench.png";
import glyph from "@/assets/brand/scalar-glyph-3d.png";
import Image from "next/image";
import type { CSSProperties } from "react";
import { ChapterText, InsideStage, type Chapter } from "./InsideStage";

/*
 * README "Features", told with the app's own windows. The screenshots are the Scalar
 * repository's docs/images for v1.1.2 (hero-quick-mode, bode-quick-plot, workbench-showcase,
 * settings-showcase), cut out of their backdrop with the window's own corner radius;
 * history.png is the History pane of workbench-showcase. The glass ƒ is docs/brand/scalar-glyph-3d.png,
 * rendered by brand/render. See SCREENSHOTS.md.
 *
 * Order follows a working session: a line in the Quick Bar, its plot, ⌘ ↩ into the Workbench,
 * the History beside it, and the settings that shape every answer.
 */
const CHAPTERS: Chapter[] = [
  {
    id: "quick-mode",
    name: "Quick Mode",
    text: "A Spotlight-style bar over whatever you’re doing. An “Interpreted as” preview shows how Scalar read your input, and the answer updates with every keystroke.",
    details: ["Exact and decimal results", "Actions on ⌘ 1–3", "Inline 2D and Bode plots"],
    keys: [{ label: "⌥" }, { label: "Space", span: 2.6 }],
    image: quickModeShot,
    alt: "The Quick Bar solving 2x^2 − 6x + 3 = 0. Below the input, the typeset equation and its two exact roots, (2√3 + 6)/4 and (−2√3 + 6)/4, with a Plot action and the RAD and j toggles.",
    width: 0.92,
  },
  {
    id: "plotter",
    name: "Plotter",
    text: "Plots that do the reading for you: roots and extrema marked on 2D curves, Bode magnitude and phase with the −3 dB point, and pole-zero maps.",
    details: ["2D", "Bode", "Pole-zero"],
    image: quickPlotShot,
    alt: "The Quick Bar with 1 / (1 + s * 4.7k * 100n), simplified to 1 / (47s/100000 + 1), and its Bode magnitude and phase plot marking −3 dB at 339 Hz. Actions: Hide Plot, Pole-Zero and inverse Laplace.",
    width: 0.76,
  },
  {
    id: "workbench",
    name: "The Workbench",
    text: "When one line isn’t enough, the bar expands into a scratchpad. Name a value once and every line that uses it recalculates when it changes.",
    details: ["Sheets on ⌘ T", "Custom functions", "Comments", "Result Inspector"],
    keys: [{ label: "⌘" }, { label: "↩" }],
    image: workbenchShot,
    alt: "The Workbench with an “RC Filter” sheet: R = 4.7k, C = 100n and fc = 1 / (2πRC) on numbered lines, a Bode plot below, and the Inspector listing the variables, BIBO Stable, a pole at −2127.66, no zeros and a DC gain of 1.",
    width: 1,
  },
  {
    id: "history",
    name: "History",
    text: "Every answer is kept and searchable, so the number you worked out an hour ago is a few letters away.",
    details: ["Searchable", "Copy as LaTeX with ⌘ ⇧ C"],
    image: historyShot,
    alt: "The History pane with a search field and past inputs and answers: 4.7k || 10k is 3.197k, 3 + 4j to polar is 5 ∠ 53.13°, d/dx ln(x^2 + 1) is 2x / (x^2 + 1), and the integral of sin(x) from 0 to π is 2.",
    width: 0.34,
  },
  {
    id: "conventions",
    name: "Your conventions",
    text: "Engineering notation the way you write it on paper, from SI prefixes to the parallel operator. Set it once in the welcome tour.",
    details: ["RAD or DEG", "j or i", "k M G m u n p", "10k || 10k", "Number formats"],
    image: settingsShot,
    alt: "Scalar’s Math & EE settings: angle mode RAD or DEG, imaginary unit j or i, Engineering number format with 6 significant digits, and switches for SI prefixes, the parallel operator and auto-numeric fallback.",
    width: 0.84,
  },
];

const INTRO =
  "Scalar is a calculator, a symbolic math engine and an engineering scratchpad in one small Mac app. Algebra, calculus, linear algebra, circuits and controls, all answered symbolically, so you get exact forms and not just decimals.";

/**
 * Both versions are in the page and CSS shows one: the scroll scene, or (without JavaScript or
 * with Reduce Motion) a still list of the same windows. Neither depends on hydration.
 */
export function InsideSection() {
  return (
    <>
      <InsideStage chapters={CHAPTERS} intro={INTRO} glyph={glyph} />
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
          What’s inside.
        </h2>
        <p
          data-reveal
          style={{ "--i": 1 } as CSSProperties}
          className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]"
        >
          {INTRO}
        </p>
        <ul className="mt-16 flex flex-col gap-20 sm:mt-24 sm:gap-32">
          {CHAPTERS.map((chapter) => (
            <li
              key={chapter.id}
              className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
            >
              <div data-reveal>
                <ChapterText chapter={chapter} headingId={`still-${chapter.id}`} />
              </div>
              <div data-reveal className="in-shot-frame flex justify-center">
                <Image
                  src={chapter.image}
                  alt={chapter.alt}
                  sizes="(min-width: 1024px) 680px, 92vw"
                  className="in-shot h-auto"
                  style={
                    {
                      "--sw": Math.min(1, chapter.width),
                      "--radius": 46 / chapter.image.width,
                    } as CSSProperties
                  }
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
