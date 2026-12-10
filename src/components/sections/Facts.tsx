import type { ReactNode } from "react";
import type { IconName } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { LICENSE_URL } from "@/lib/site";

/* README.md ("Why Scalar?", "Installation & Updates"), LICENSE and Settings → Updates. */
const FACTS: { icon: IconName; title: string; text: ReactNode }[] = [
  {
    icon: "offline",
    title: "100% offline",
    text: "Every calculation runs on your Mac. No internet connection required, and no cloud latency.",
  },
  {
    icon: "person",
    title: "No account",
    text: "No sign-up and no account walls. The only request Scalar makes is the update check, and you can turn it off.",
  },
  {
    icon: "chip",
    title: "Native, not a web page",
    text: "AppKit, SwiftUI and a C++17 engine. Zero Electron, zero WebKit.",
  },
  {
    icon: "feather",
    title: "Under 15 MB",
    text: "A small footprint on disk, and automatic idle sleep keeps Scalar practically invisible in RAM.",
  },
  {
    icon: "license",
    title: "Open source",
    text: (
      <>
        Released under the{" "}
        <a
          href={LICENSE_URL}
          className="font-medium text-accent-text underline-offset-2 hover:underline"
        >
          MIT License
        </a>
        . Read the code, or build Scalar yourself.
      </>
    ),
  },
  {
    icon: "shield",
    title: "Verified updates",
    text: "Scalar checks every download against its SHA-256 checksum and updates itself in one click.",
  },
];

export function Facts() {
  return (
    <section
      aria-labelledby="facts-title"
      className="border-y-[0.5px] border-hairline bg-surface/40 px-5 py-24 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-[1120px]">
        <h2
          id="facts-title"
          data-reveal
          className="mx-auto max-w-[640px] text-center text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[36px]"
        >
          Native, private and tiny
        </h2>
        <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FACTS.map((fact, index) => (
            <li key={fact.title} data-reveal style={{ "--i": index % 3 }} className="flex gap-4">
              <IconTile name={fact.icon} size={36} />
              <div>
                <h3 className="text-[16.5px] font-semibold text-ink">{fact.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{fact.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
