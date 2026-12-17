import historyShot from "@/assets/screens/history.png";
import quickModeShot from "@/assets/screens/quick-mode.png";
import quickPlotShot from "@/assets/screens/quick-plot.png";
import settingsShot from "@/assets/screens/settings.png";
import workbenchShot from "@/assets/screens/workbench.png";
import glyph from "@/assets/brand/scalar-glyph-3d.png";
import Image from "next/image";
import type { CSSProperties } from "react";
import { InsideStage, type Chapter } from "./InsideStage";
import { Keycap } from "@/components/ui/Keycap";

/*
 * README "Features", told as a spatial macOS instrument stage using Scalar's real windows
 * (v1.1.2 screenshots cut cleanly to their native window radius; see SCREENSHOTS.md).
 *
 * Every chapter carries its exact focal anchor for the travelling 3D ƒ (read live by
 * GlyphConductor), precision spatial callouts mapped to real UI coordinates inside each window,
 * and concise One-Line copy.
 */
const CHAPTERS: Chapter[] = [
  {
    id: "quick-mode",
    name: "Quick Mode",
    shortName: "Quick",
    watermark: "Quick Mode",
    text: "Press ⌥ Space over anything you’re working on and watch exact symbolic results appear with every keystroke.",
    keys: [{ label: "⌥" }, { label: "Space", span: 2.5 }],
    image: quickModeShot,
    alt: "The Quick Bar solving 2x^2 − 6x + 3 = 0. Below the input, the typeset equation and its two exact roots, (2√3 + 6)/4 and (−2√3 + 6)/4, with a Plot action and the RAD and j toggles.",
    width: 0.78,
    anchor: { x: 14, y: 0, mode: "stand", scale: 1.0 },
    pins: [
      {
        label: "Exact symbolic roots",
        detail: "(2√3 + 6)/4",
        px: 22.5,
        py: 73,
        tx: 16,
        ty: 118,
        align: "left",
      },
      {
        label: "Live RAD · j & Plot",
        detail: "⌘ 1–3 actions",
        px: 85.5,
        py: 94.5,
        tx: 86,
        ty: 118,
        align: "right",
      },
    ],
  },
  {
    id: "plotter",
    name: "Plotter",
    shortName: "Plot",
    watermark: "Plotter",
    text: "2D curves, Bode magnitude and phase with automatic −3 dB markers, and pole-zero maps inline.",
    image: quickPlotShot,
    alt: "The Quick Bar with 1 / (1 + s * 4.7k * 100n), simplified to 1 / (47s/100000 + 1), and its Bode magnitude and phase plot marking −3 dB at 339 Hz. Actions: Hide Plot, Pole-Zero and inverse Laplace.",
    width: 0.62,
    anchor: { x: 88, y: 0, mode: "stand", scale: 0.92 },
    reticle: {
      px: 46.5,
      py: 53.5,
      label: "−3 dB corner",
      detail: "339 Hz",
    },
    pins: [
      {
        label: "2D · Bode · Pole-Zero · L⁻¹",
        detail: "Instant inline switch",
        px: 29,
        py: 97.5,
        tx: 22,
        ty: 113,
        align: "left",
      },
    ],
  },
  {
    id: "workbench",
    name: "The Workbench",
    shortName: "Bench",
    watermark: "Workbench",
    text: "Expand any line with ⌘ ↩ into a multi-sheet scratchpad where variables, plots and stability update live.",
    keys: [{ label: "⌘" }, { label: "↩" }],
    image: workbenchShot,
    alt: "The Workbench with an “RC Filter” sheet: R = 4.7k, C = 100n and fc = 1 / (2πRC) on numbered lines, a Bode plot below, and the Inspector listing the variables, BIBO Stable, a pole at −2127.66, no zeros and a DC gain of 1.",
    width: 0.78,
    anchor: { x: 84, y: 0, mode: "stand", scale: 0.96 },
    pins: [
      {
        label: "Reactive variables",
        detail: "R = 4.7k · C = 100n",
        px: 31.5,
        py: 23.5,
        tx: -12,
        ty: 24,
        align: "right",
      },
      {
        label: "Live stability inspector",
        detail: "BIBO Stable · −2127.66",
        px: 85.5,
        py: 54,
        tx: 112,
        ty: 54,
        align: "left",
      },
    ],
  },
  {
    id: "history",
    name: "History",
    shortName: "History",
    watermark: "History",
    text: "Every calculation stays indexed, searchable, and ready to copy as LaTeX with ⌘ ⇧ C.",
    keys: [{ label: "⌘" }, { label: "⇧" }, { label: "C" }],
    image: historyShot,
    alt: "The History pane with a search field and past inputs and answers: 4.7k || 10k is 3.197k, 3 + 4j to polar is 5 ∠ 53.13°, d/dx ln(x^2 + 1) is 2x / (x^2 + 1), and the integral of sin(x) from 0 to π is 2.",
    width: 0.255,
    anchor: { x: 50, y: 0, mode: "stand", scale: 0.94 },
    specimens: [
      { expr: "4.7k || 10k", result: "3.197k" },
      { expr: "3 + 4j to polar", result: "5 ∠ 53.13°" },
      { expr: "d/dx ln(x² + 1)", result: "2x / (x² + 1)" },
    ],
  },
  {
    id: "conventions",
    name: "Your conventions",
    shortName: "Setup",
    watermark: "Conventions",
    text: "Engineering notation the way you write it on paper — RAD or DEG, j or i, SI prefixes and 10k || 10k.",
    image: settingsShot,
    alt: "Scalar’s Math & EE settings: angle mode RAD or DEG, imaginary unit j or i, Engineering number format with 6 significant digits, and switches for SI prefixes, the parallel operator and auto-numeric fallback.",
    width: 0.64,
    anchor: { x: 82, y: 0, mode: "stand", scale: 0.96 },
    pins: [
      {
        label: "Angle & imaginary unit",
        detail: "RAD / DEG · j / i",
        px: 83,
        py: 27,
        tx: 112,
        ty: 27,
        align: "left",
      },
      {
        label: "Paper-native syntax",
        detail: "SI prefixes · 10k || 10k",
        px: 91,
        py: 78,
        tx: 112,
        ty: 78,
        align: "left",
      },
    ],
  },
];

const INTRO =
  "A calculator, a symbolic math engine and an engineering scratchpad — native to macOS, built for exact answers.";

/**
 * Both versions ship in HTML and CSS reveals one: the spatial scroll stage, or (without JavaScript
 * or with Reduce Motion) a clean, unpinned editorial layout of the same five windows.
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
          className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]"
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
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                  <h3
                    id={`still-${chapter.id}`}
                    className="text-[clamp(30px,3.4vw,44px)] leading-[1.06] font-semibold tracking-[-0.035em] text-ink"
                  >
                    {chapter.name}
                  </h3>
                  {chapter.keys ? (
                    <span aria-hidden="true" className="flex gap-1.5">
                      {chapter.keys.map((key) => (
                        <Keycap key={key.label} size={12} span={key.span}>
                          {key.label}
                        </Keycap>
                      ))}
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-ink-2 sm:text-[18px]">
                  {chapter.text}
                </p>
              </div>
              <div data-reveal className="in-shot-frame flex justify-center">
                <Image
                  src={chapter.image}
                  alt={chapter.alt}
                  sizes="(min-width: 1024px) 680px, 92vw"
                  className="in-shot h-auto"
                  style={
                    {
                      "--sw": Math.min(1, chapter.width * 1.15),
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
