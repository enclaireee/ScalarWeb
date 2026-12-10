import { MathText } from "@/components/math/MathText";
import { Icon } from "@/components/ui/Icon";
import { Raised } from "@/components/ui/Raised";
import { BodeSketch } from "./BodeSketch";

/*
 * The welcome tour's Workbench miniature (OnboardingSteps.swift, WorkbenchMockCard): an RC
 * filter scratchpad whose last line is the cutoff frequency, and the Bode plot it implies.
 */
const LINES = [
  { id: 1, input: "# RC low-pass filter", comment: true },
  { id: 2, input: "R = 4.7k", result: "4.7\\,\\text{k}" },
  { id: 3, input: "C = 100n", result: "100\\,\\text{n}" },
  { id: 4, input: "fc = 1/(2*pi*R*C)", result: "\\approx 338.6\\,\\text{Hz}", highlighted: true },
] as const satisfies readonly {
  id: number;
  input: string;
  result?: string;
  comment?: boolean;
  highlighted?: boolean;
}[];

export function WorkbenchMock({ className = "" }: { className?: string }) {
  return (
    <Raised className={`overflow-hidden rounded-[18px] ${className}`}>
      <div aria-hidden="true" className="flex h-11 items-center gap-1.5 px-4">
        <span className="flex h-6 items-center rounded-full bg-accent-wash px-3 text-[12px] font-semibold text-ink">
          RC Filter
        </span>
        <span className="px-2 text-[12px] font-medium text-ink-3">Bode Lab</span>
        <span className="text-[14px] leading-none text-ink-3">+</span>
        <Icon name="inspector" size={15} className="ml-auto text-ink-3" />
      </div>
      <div className="h-[0.5px] bg-hairline" />

      <ol className="space-y-0.5 p-2.5" aria-label="Scratchpad">
        {LINES.map((line) => {
          const highlighted = "highlighted" in line && line.highlighted;
          return (
            <li
              key={line.id}
              className={`flex h-9 items-center gap-3 rounded-[8px] px-2.5 ${highlighted ? "bg-accent-wash" : ""}`}
            >
              <span
                aria-hidden="true"
                className={`w-3 text-right font-mono text-[11px] ${highlighted ? "text-accent-text" : "text-ink-3"}`}
              >
                {line.id}
              </span>
              <code
                className={`truncate text-[13px] ${
                  "comment" in line ? "text-ink-2 italic" : "font-medium text-ink"
                }`}
              >
                {line.input}
              </code>
              {"result" in line ? (
                <MathText
                  latex={line.result}
                  className={`ml-auto shrink-0 text-[14px] ${highlighted ? "text-ink" : "text-ink-2"}`}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="px-4 pt-1 pb-4">
        <BodeSketch />
      </div>
    </Raised>
  );
}
