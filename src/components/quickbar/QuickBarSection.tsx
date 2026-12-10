import { QUICK_BAR_EXAMPLES } from "@/lib/examples";
import { renderMath } from "@/lib/katex";
import { QuickBarDemo, type RenderedExample } from "./QuickBarDemo";

/**
 * "Type math the way you'd write it" (welcome tour, step 3) with the live Quick Bar replica.
 * Every result is typeset here on the server and handed to the demo as markup. It shares the
 * first screen with the hero, so it renders visible instead of waiting for a scroll reveal.
 */
export function QuickBarSection() {
  const examples: RenderedExample[] = QUICK_BAR_EXAMPLES.map(
    ({ interpreted, result, ...rest }) => ({
      ...rest,
      interpretedHtml: interpreted ? renderMath(interpreted) : undefined,
      resultHtml: renderMath(`\\displaystyle ${result}`),
    }),
  );

  return (
    <section aria-labelledby="quickbar-title" className="relative px-5 pb-24 sm:px-8 sm:pb-32">
      <div className="mx-auto max-w-[640px] text-center">
        <h2
          id="quickbar-title"
          className="text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[36px]"
        >
          Type math the way you’d write it
        </h2>
        <p className="mt-3 text-[17px] leading-relaxed text-ink-2">
          Results update as you type. No Enter key, no special syntax.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-[720px] sm:mt-12">
        <QuickBarDemo examples={examples} />
      </div>
    </section>
  );
}
