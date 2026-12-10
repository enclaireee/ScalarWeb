import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BUILD_FROM_SOURCE_URL, LICENSE_URL, REPO_URL } from "@/lib/site";

/*
 * What people ask before they install. Every answer traces to README.md, PRODUCT.md or the
 * install notes on /download.
 */
const QUESTIONS: { q: string; a: ReactNode }[] = [
  {
    q: "Is it really free?",
    a: (
      <>
        Yes. Scalar is open source under the{" "}
        <a href={LICENSE_URL} className="font-medium text-accent-text hover:underline">
          MIT License
        </a>
        . There’s no account to make and nothing to buy, and the{" "}
        <a href={REPO_URL} className="font-medium text-accent-text hover:underline">
          code is on GitHub
        </a>
        .
      </>
    ),
  },
  {
    q: "Which Macs does it run on?",
    a: (
      <>
        macOS 14 Sonoma or later on Apple Silicon. Releases are built for arm64; Intel Macs can{" "}
        <a href={BUILD_FROM_SOURCE_URL} className="font-medium text-accent-text hover:underline">
          build it from source
        </a>
        . On macOS 26 it picks up Liquid Glass.
      </>
    ),
  },
  {
    q: "Does it need an internet connection?",
    a: "No. Every calculation runs on your Mac, so it works fully offline. Scalar checks for updates on its own, and you can turn that off in Settings → Updates.",
  },
  {
    q: "How is it different from a calculator?",
    a: "It works symbolically. Solve 2x² − 6x + 3 = 0 and you get x = (3 ± √3)/2, with the decimals beside it. It also differentiates, integrates, inverts matrices, takes Laplace transforms and draws Bode plots, all from the same bar.",
  },
  {
    q: "Why does macOS ask me to allow it the first time?",
    a: (
      <>
        Releases are signed ad hoc by Scalar’s open-source build rather than notarized, so
        Gatekeeper blocks the first launch. Click Open Anyway in System Settings → Privacy &amp;
        Security. The{" "}
        <Link href="/download" className="font-medium text-accent-text hover:underline">
          download page
        </Link>{" "}
        walks through it and shows how to check the SHA-256 first.
      </>
    ),
  },
  {
    q: "Can I change the shortcut?",
    a: "Yes. ⌥ Space is the default, and you can set your own. Inside the bar, ⌘ ↩ opens the Workbench, ⌘ 1–3 run the suggested actions and ⌘ ⇧ C copies the result as LaTeX.",
  },
];

export function Questions() {
  return (
    <section aria-labelledby="questions-title" className="px-6 pb-28 sm:pb-40">
      <div className="mx-auto max-w-[860px]">
        <h2
          id="questions-title"
          data-reveal
          className="text-center text-[clamp(30px,3.6vw,44px)] leading-tight font-semibold tracking-[-0.03em] text-ink"
        >
          Questions, answered.
        </h2>
        <div className="mt-12 border-t border-line sm:mt-16">
          {QUESTIONS.map((item, index) => (
            <details
              key={item.q}
              data-reveal
              style={{ "--i": index } as CSSProperties}
              className="faq group border-b border-line"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[18px] font-semibold tracking-[-0.015em] text-ink sm:text-[20px]">
                {item.q}
                <span
                  aria-hidden="true"
                  className="relative grid size-8 shrink-0 place-items-center rounded-full text-ink-2 glass-chip"
                >
                  <span className="absolute h-[1.5px] w-3 rounded-full bg-current" />
                  <span className="absolute h-3 w-[1.5px] rounded-full bg-current transition-transform duration-300 ease-glass group-open:rotate-90 group-open:opacity-0" />
                </span>
              </summary>
              <div className="faq-body">
                <p className="max-w-[64ch] pb-7 text-[16px] leading-relaxed text-ink-2 sm:text-[17px]">
                  {item.a}
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
