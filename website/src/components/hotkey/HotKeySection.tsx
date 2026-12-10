import { HotKeyDemo } from "./HotKeyDemo";

/** "Open Scalar from anywhere" (welcome tour, step 2). */
export function HotKeySection() {
  return (
    <section
      aria-labelledby="hotkey-title"
      className="border-y-[0.5px] border-hairline bg-surface/40 px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-[640px] text-center">
        <h2
          id="hotkey-title"
          data-reveal
          className="text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[36px]"
        >
          Open Scalar from anywhere
        </h2>
        <p data-reveal style={{ "--i": 1 }} className="mt-3 text-[17px] leading-relaxed text-ink-2">
          Press ⌥ Space. It works on top of any app, even in full screen, and gets out of the way
          when you’re done.
        </p>
      </div>

      <div data-reveal style={{ "--i": 2 }} className="mt-12">
        <HotKeyDemo />
      </div>

      <p data-reveal style={{ "--i": 3 }} className="mt-4 text-center text-[13px] text-ink-3">
        You can change the shortcut in Settings.
      </p>
    </section>
  );
}
