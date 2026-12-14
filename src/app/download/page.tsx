import type { Metadata } from "next";
import { AppIcon } from "@/components/brand/AppIcon";
import { DownloadCard } from "@/components/download/DownloadCard";
import { InstallSteps } from "@/components/download/InstallSteps";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Icon } from "@/components/ui/Icon";
import { getLatestRelease } from "@/lib/github";
import { jsonLdString, softwareApplication } from "@/lib/jsonld";
import { BUILD_FROM_SOURCE_URL, LATEST_RELEASE_URL, RELEASES_URL, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Download",
  description:
    "Download Scalar for Mac: the latest DMG with its version, size and SHA-256 checksum, system requirements, and how to install it.",
  alternates: { canonical: "/download" },
  openGraph: {
    title: "Download Scalar for Mac",
    description: "Free and open source. macOS 14 or later on Apple Silicon.",
    url: "/download",
  },
};

/* project.yml (deploymentTarget 14.0), release.yml (arm64 assets), README.md ("<15 MB"). */
const REQUIREMENTS: { title: string; text: string }[] = [
  { title: "macOS 14 Sonoma or later", text: "Liquid Glass appears on macOS 26." },
  { title: "Apple Silicon", text: "Releases are built for arm64 Macs." },
  { title: "Under 15 MB", text: "Zero Electron, zero WebKit." },
];

const BUILD_COMMANDS = `brew install gmp mpfr eigen xcodegen
./scripts/build-release.sh`;

export default async function DownloadPage() {
  const release = await getLatestRelease();
  const dmgName = release ? release.dmg.name : "Scalar-<version>-arm64.dmg";
  const jsonLd = softwareApplication(release, new URL("/download", siteUrl()).href);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <section className="px-5 pt-32 pb-16 sm:px-8 sm:pt-40">
        <div className="mx-auto max-w-[900px]">
          <div className="mx-auto w-fit">
            <AppIcon size={168} priority />
          </div>
          <h1 className="mt-10 text-center text-[clamp(48px,7vw,84px)] leading-[0.98] font-semibold tracking-[-0.045em] text-ink">
            Download Scalar
          </h1>
          <p className="mt-5 text-center text-[18px] text-ink-2">
            Free and open source, straight from the latest GitHub release.
          </p>
          <DownloadCard className="mx-auto mt-12 max-w-[620px]" />
        </div>
      </section>

      <div className="mx-auto max-w-[1120px] space-y-24 px-5 pt-12 pb-28 sm:px-8 sm:pt-16">
        <section aria-labelledby="install-title">
          <h2
            id="install-title"
            data-reveal
            className="text-[clamp(30px,3.6vw,44px)] leading-tight font-semibold tracking-[-0.03em] text-ink"
          >
            Install in three steps
          </h2>
          <div className="mt-9">
            <InstallSteps />
          </div>
        </section>

        <section aria-labelledby="requirements-title">
          <h2
            id="requirements-title"
            data-reveal
            className="text-[clamp(30px,3.6vw,44px)] leading-tight font-semibold tracking-[-0.03em] text-ink"
          >
            Requirements
          </h2>
          <dl className="mt-9 grid grid-cols-1 border-t border-line sm:grid-cols-3">
            {REQUIREMENTS.map((item, index) => (
              <div
                key={item.title}
                data-reveal
                style={{ "--i": index }}
                className="border-b border-line py-6 sm:border-b-0 sm:pr-8"
              >
                <dt className="text-[19px] font-semibold tracking-[-0.015em] text-ink">
                  {item.title}
                </dt>
                <dd className="mt-1.5 text-[15px] text-ink-2">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <section id="verify" aria-labelledby="verify-title" data-reveal className="scroll-mt-20">
            <h2 id="verify-title" className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
              Verify the download
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Every release publishes a SHA-256 checksum next to the disk image. Run this in
              Terminal and compare the result with{" "}
              {release?.dmg.sha256 ? (
                "the checksum above."
              ) : (
                <>
                  the <code className="text-[13.5px] text-ink">.sha256</code> file on the{" "}
                  <a
                    href={LATEST_RELEASE_URL}
                    className="font-medium text-accent-text hover:underline"
                  >
                    release page
                  </a>
                  .
                </>
              )}
            </p>
            <CodeBlock
              className="mt-5"
              code={`shasum -a 256 ~/Downloads/${dmgName}`}
              label="Copy the checksum command"
            />
          </section>

          <section aria-labelledby="updating-title" data-reveal style={{ "--i": 1 }}>
            <h2
              id="updating-title"
              className="text-[22px] font-semibold tracking-[-0.02em] text-ink"
            >
              Updating
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Choose <strong className="font-semibold text-ink">Check for Updates…</strong> from
              Scalar’s menu bar icon, the About window or{" "}
              <strong className="font-semibold text-ink">Settings → Updates</strong>. Scalar
              verifies every download with SHA-256 and updates itself in one click. It checks
              automatically unless you turn that off in the same place.
            </p>
          </section>

          <section aria-labelledby="source-title" data-reveal>
            <h2 id="source-title" className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
              Intel Mac? Build from source
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Releases are built for Apple Silicon. On any Mac with macOS 14, Xcode 16 and Homebrew,
              you can build Scalar yourself from a clone of the repository:
            </p>
            <CodeBlock className="mt-5" code={BUILD_COMMANDS} label="Copy the build commands" />
            <a
              href={BUILD_FROM_SOURCE_URL}
              className="mt-4 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-accent-text hover:underline"
            >
              Full build instructions
              <Icon name="arrowRight" size={15} />
            </a>
          </section>

          <section aria-labelledby="releases-title" data-reveal style={{ "--i": 1 }}>
            <h2
              id="releases-title"
              className="text-[22px] font-semibold tracking-[-0.02em] text-ink"
            >
              All releases
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Earlier versions, release notes, ZIP archives and checksums are on GitHub.
            </p>
            <a
              href={RELEASES_URL}
              className="group glass relative mt-5 flex press items-center gap-4 rounded-[20px] p-4 [--press-scale:0.985]"
            >
              <Icon name="github" size={22} className="text-ink" />
              <span className="flex-1 text-[15px] font-medium text-ink group-hover:underline">
                Scalar releases on GitHub
              </span>
              <Icon name="external" size={16} className="text-ink-3" />
            </a>
          </section>
        </div>
      </div>
    </>
  );
}
