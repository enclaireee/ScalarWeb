import type { CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Keycap } from "@/components/ui/Keycap";

/*
 * README "Features": what each part of the app does, in a sentence or two. Shown after the
 * demos, for the visitor who wants to know what else is in there before downloading.
 */
const FEATURES: {
  icon: IconName;
  name: string;
  text: string;
  details: string[];
  keys?: { label: string; span?: number }[];
}[] = [
  {
    icon: "scratchpad",
    name: "Quick Mode",
    text: "A Spotlight-style bar over whatever you’re doing. An “Interpreted as” preview shows how Scalar read your input, and the answer updates with every keystroke.",
    details: ["Exact and decimal results", "Actions on ⌘ 1–3", "Inline 2D and Bode plots"],
    keys: [{ label: "⌥" }, { label: "Space", span: 2.6 }],
  },
  {
    icon: "inspector",
    name: "The Workbench",
    text: "When one line isn’t enough, the bar expands into a scratchpad. Name a value once and every line that uses it recalculates when it changes.",
    details: ["Sheets on ⌘ T", "Custom functions", "Comments", "Result Inspector"],
    keys: [{ label: "⌘" }, { label: "↩" }],
  },
  {
    icon: "chart",
    name: "Plotter",
    text: "Plots that do the reading for you: roots and extrema marked on 2D curves, Bode magnitude and phase with the −3 dB point, and pole-zero maps.",
    details: ["2D", "Bode", "Pole-zero"],
  },
  {
    icon: "sliders",
    name: "Your conventions",
    text: "Engineering notation the way you write it on paper, from SI prefixes to the parallel operator. Set it once in the welcome tour.",
    details: ["RAD or DEG", "j or i", "k M G m u n p", "10k || 10k", "Number formats"],
  },
  {
    icon: "history",
    name: "History",
    text: "Every answer is kept and searchable, so the number you worked out an hour ago is a few letters away.",
    details: ["Searchable", "Copy as LaTeX with ⌘ ⇧ C"],
  },
];

export function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="scroll-mt-20 px-6 pt-28 pb-8 sm:pt-40"
    >
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2
            id="features-title"
            data-reveal
            className="text-[clamp(44px,6vw,80px)] leading-[0.98] font-semibold tracking-[-0.04em] text-ink"
          >
            What’s inside.
          </h2>
          <p
            data-reveal
            style={{ "--i": 1 } as CSSProperties}
            className="mt-6 max-w-[40ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]"
          >
            Scalar is a calculator, a symbolic math engine and an engineering scratchpad in one
            small Mac app. Algebra, calculus, linear algebra, circuits and controls, all answered
            symbolically, so you get exact forms and not just decimals.
          </p>
        </div>

        <ul className="border-t border-line">
          {FEATURES.map((feature, index) => (
            <li
              key={feature.name}
              data-reveal
              style={{ "--i": index } as CSSProperties}
              className="grid gap-4 border-b border-line py-8 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-x-6 sm:py-10"
            >
              <span
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-[14px] text-accent-text glass-chip"
              >
                <Icon name={feature.icon} size={20} />
              </span>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <h3 className="text-[clamp(24px,2.4vw,30px)] leading-tight font-semibold tracking-[-0.025em] text-ink">
                    {feature.name}
                  </h3>
                  {feature.keys ? (
                    <span aria-hidden="true" className="flex gap-1.5">
                      {feature.keys.map((key) => (
                        <Keycap key={key.label} size={13} span={key.span}>
                          {key.label}
                        </Keycap>
                      ))}
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 max-w-[58ch] text-[16px] leading-relaxed text-ink-2 sm:text-[17px]">
                  {feature.text}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {feature.details.map((detail) => (
                    <li
                      key={detail}
                      className="rounded-full px-3 py-1.5 font-system text-[13px] font-medium text-ink-2 glass-chip"
                    >
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
