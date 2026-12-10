import { MiniKeycap } from "@/components/ui/MiniKeycap";
import { Raised } from "@/components/ui/Raised";
import { SHORTCUTS } from "@/lib/examples";

/** README.md, "Keyboard Shortcuts". */
export function Shortcuts() {
  return (
    <section
      id="shortcuts"
      aria-labelledby="shortcuts-title"
      className="scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32"
    >
      <header className="mx-auto max-w-[640px] text-center">
        <p data-reveal className="text-[14px] font-semibold text-accent-text">
          Shortcuts
        </p>
        <h2
          id="shortcuts-title"
          data-reveal
          style={{ "--i": 1 }}
          className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[40px]"
        >
          Keep your hands on the keyboard
        </h2>
      </header>

      <Raised
        as="dl"
        data-reveal
        style={{ "--i": 2 }}
        className="mx-auto mt-12 grid max-w-[920px] overflow-hidden rounded-[20px] md:grid-cols-2"
      >
        {SHORTCUTS.map((shortcut, index) => (
          <div
            key={shortcut.action}
            className={`flex items-center justify-between gap-4 border-hairline px-5 py-4 sm:px-6 ${
              index > 0 ? "border-t-[0.5px]" : ""
            } ${index === 1 ? "md:border-t-0" : ""} ${index % 2 === 1 ? "md:border-l-[0.5px]" : ""}`}
          >
            <dt className="text-[15px] text-ink">
              {shortcut.action}
              {shortcut.note ? (
                <span className="ml-2 text-[12.5px] text-ink-3">{shortcut.note}</span>
              ) : null}
            </dt>
            <dd className="flex shrink-0 items-center gap-1">
              {shortcut.keys.map((key) => (
                <MiniKeycap key={key}>{key}</MiniKeycap>
              ))}
            </dd>
          </div>
        ))}
      </Raised>
    </section>
  );
}
