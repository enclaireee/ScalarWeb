import type { CSSProperties } from "react";
import { Keycap } from "@/components/ui/Keycap";

/* README "Keyboard Shortcuts": the ones a first-time user reaches for. */
const KEYS: { keys: { label: string; span?: number }[]; action: string }[] = [
  { keys: [{ label: "⌥" }, { label: "Space", span: 2.6 }], action: "Open from any app" },
  { keys: [{ label: "⌘" }, { label: "↩" }], action: "Workbench" },
  { keys: [{ label: "⌘" }, { label: "1–3", span: 1.3 }], action: "Run an action" },
  { keys: [{ label: "⌘" }, { label: "⇧" }, { label: "C" }], action: "Copy as LaTeX" },
];

export function Shortcuts() {
  return (
    <section aria-labelledby="keys-title" className="px-6 pb-28 sm:pb-40">
      <h2
        id="keys-title"
        data-reveal
        className="text-center text-[clamp(30px,3.6vw,44px)] leading-tight font-semibold tracking-[-0.03em] text-ink"
      >
        Hands stay on the keys.
      </h2>
      <ul className="mx-auto mt-12 flex max-w-[1040px] flex-wrap items-start justify-center gap-x-12 gap-y-10 sm:mt-16 sm:gap-x-16">
        {KEYS.map((item, index) => (
          <li
            key={item.action}
            data-reveal
            style={{ "--i": index } as CSSProperties}
            className="flex flex-col items-center gap-4"
          >
            <span className="flex gap-2">
              {item.keys.map((key) => (
                <Keycap key={key.label} size={18} span={key.span}>
                  {key.label}
                </Keycap>
              ))}
            </span>
            <span className="text-[15px] text-ink-2">{item.action}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
