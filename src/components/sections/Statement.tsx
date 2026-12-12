import Image from "next/image";
import glyphImage from "@/assets/brand/scalar-glyph-3d.png";
import type { DownloadFacts } from "@/components/statement/proofs";
import { StatementStage, StillProof, type Fact } from "@/components/statement/StatementStage";
import { getLatestRelease } from "@/lib/github";

/**
 * Why Scalar: README "Why Scalar?" and LICENSE, one fact at a time, each with a small scene that
 * proves it. The download size and hash are the latest release's own, from GitHub; without them
 * the size fact keeps the README's bound and the scene shows no numbers.
 *
 * Both versions are in the page and CSS shows one: the pinned stage, or (without JavaScript or
 * with Reduce Motion) a still list of the same facts with their scenes at rest.
 */
export async function Statement() {
  const release = await getLatestRelease();
  const megabytes = release ? release.dmg.size / 1_000_000 : null;
  const download: DownloadFacts = {
    file: release?.dmg.name ?? "Scalar-arm64.dmg",
    megabytes,
    sha256: release?.dmg.sha256 ?? null,
  };
  const size = megabytes ? `${megabytes.toFixed(1)} MB` : "Under 15 MB";

  const facts: Fact[] = [
    {
      id: "offline",
      headline: "Your math stays on your Mac.",
      note: "There’s no account and no server behind it. Every answer is worked out on the Mac in front of you, so it still works on a plane.",
    },
    {
      id: "native",
      headline: "Built from Mac parts.",
      note: "AppKit and SwiftUI draw the windows and a C++17 engine does the algebra. There’s no Electron and no web view anywhere in it.",
    },
    {
      id: "size",
      headline: `${size} for the whole app.`,
      note: "Updates come in with one click, and each one is checked against its SHA-256 hash before it installs.",
    },
    {
      id: "source",
      headline: "Free. The code is on GitHub.",
      note: "It’s MIT licensed. If you’d rather not take our word for any of this, read the source or build it yourself.",
    },
  ];

  return (
    <>
      <StatementStage facts={facts} download={download} />
      <section aria-labelledby="statement-still-title" className="st-still px-6 py-28 sm:py-40">
        <h2 id="statement-still-title" className="sr-only">
          Why Scalar
        </h2>
        <ul className="mx-auto flex max-w-[1180px] flex-col gap-24 sm:gap-32">
          {facts.map((fact, index) => (
            <li
              key={fact.id}
              className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16"
            >
              <div>
                <h3 className="font-display text-[clamp(40px,5.4vw,80px)] leading-[0.98] font-semibold tracking-[-0.045em] text-ink">
                  {fact.headline}
                  {index === 0 ? (
                    <span aria-hidden="true" className="statement-spot">
                      <Image
                        src={glyphImage}
                        alt=""
                        sizes="120px"
                        loading="lazy"
                        className="glyph-still h-full w-auto"
                      />
                    </span>
                  ) : null}
                </h3>
                <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">
                  {fact.note}
                </p>
              </div>
              <div className="st-still-card glass">
                <StillProof id={fact.id} download={download} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
