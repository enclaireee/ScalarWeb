import { MathText } from "@/components/math/MathText";
import { CopyButton } from "@/components/ui/CopyButton";
import { IconTile } from "@/components/ui/IconTile";
import { Raised } from "@/components/ui/Raised";
import { EXAMPLE_GROUPS } from "@/lib/examples";
import { ExampleTabs } from "./ExampleTabs";

/** README.md, "What You Can Type". Results are typeset here; see lib/examples.ts for sources. */
export function Examples() {
  const panels = EXAMPLE_GROUPS.map((group) => (
    <Raised as="ul" key={group.id} className="divide-y-[0.5px] divide-hairline rounded-[20px]">
      {group.examples.map((example) => (
        <li
          key={example.input}
          className="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:px-6"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <code className="truncate text-[15px] font-medium text-ink">{example.input}</code>
              <CopyButton
                text={example.input}
                label={`Copy ${example.input}`}
                className="-my-1 size-7"
              />
            </div>
            <p className="mt-1 text-[13.5px] text-ink-2">{example.description}</p>
          </div>
          <div className="-my-1 flex min-w-0 items-baseline gap-3 overflow-x-auto overflow-y-hidden py-2 text-[17px] text-ink sm:justify-end">
            <MathText latex={`\\displaystyle ${example.result}`} />
            {example.secondary ? (
              <span className="shrink-0 text-[13.5px] text-ink-2 tabular-nums">
                {example.secondary}
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </Raised>
  ));

  return (
    <section
      id="examples"
      aria-labelledby="examples-title"
      className="scroll-mt-16 border-t-[0.5px] border-hairline px-5 py-24 sm:px-8 sm:py-32"
    >
      <header className="mx-auto max-w-[640px] text-center">
        <p data-reveal className="text-[14px] font-semibold text-accent-text">
          Examples
        </p>
        <h2
          id="examples-title"
          data-reveal
          style={{ "--i": 1 }}
          className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[40px]"
        >
          What you can type
        </h2>
        <p data-reveal style={{ "--i": 2 }} className="mt-4 text-[17px] leading-relaxed text-ink-2">
          Scalar understands natural mathematical and engineering notation out of the box.
        </p>
      </header>

      <div data-reveal style={{ "--i": 3 }} className="mx-auto mt-12 max-w-[860px]">
        <ExampleTabs
          tabs={EXAMPLE_GROUPS.map(({ id, title }) => ({ id, title }))}
          panels={panels}
        />

        <aside className="mt-8 flex gap-4 rounded-[16px] border-[0.5px] border-hairline bg-accent-wash p-5">
          <IconTile name="scratchpad" size={32} />
          <p className="text-[14.5px] leading-relaxed text-ink-2">
            <strong className="font-semibold text-ink">
              Paste straight from PDFs, textbooks and ChatGPT.
            </strong>{" "}
            Scalar normalizes Unicode math symbols (<code className="text-ink">× ÷ ² √ π ∠ °</code>)
            and raw LaTeX like <code className="text-ink">{"\\frac{x^2+1}{x-1}"}</code>. Copy, paste
            and get your answer.
          </p>
        </aside>
      </div>
    </section>
  );
}
