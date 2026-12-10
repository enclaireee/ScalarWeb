import { ScalarAppIcon } from "@/components/brand/ScalarAppIcon";
import { PlatformNote } from "@/components/download/PlatformNote";
import { GlossLink } from "@/components/ui/GlossButton";
import { Icon } from "@/components/ui/Icon";
import { formatMegabytes } from "@/lib/format";
import { getLatestRelease } from "@/lib/github";
import { LATEST_RELEASE_URL, REPO_URL, REQUIREMENTS, TAGLINE } from "@/lib/site";

/**
 * The first screen, drawn on the page's lit paper (see the home page). Fully server-rendered: the ƒ writes itself with CSS, so the hero needs no
 * client JavaScript to look finished.
 */
export async function Hero() {
  const release = await getLatestRelease();

  return (
    <section>
      <div className="mx-auto flex max-w-[1120px] flex-col items-center px-5 pt-16 pb-14 text-center sm:px-8 sm:pt-24 sm:pb-20">
        <ScalarAppIcon
          size={104}
          draw
          className="[filter:drop-shadow(0_1px_1px_rgba(0,0,0,0.1))_drop-shadow(0_8px_14px_rgba(23,29,82,0.24))]"
        />

        <h1 className="mt-7 text-[52px] leading-none font-semibold tracking-[-0.035em] text-ink sm:text-[64px]">
          Scalar
        </h1>
        <p className="mt-4 max-w-[30ch] text-[19px] leading-snug text-ink-2 sm:text-[21px]">
          {TAGLINE}
        </p>

        <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <GlossLink
            href={release ? release.dmg.url : LATEST_RELEASE_URL}
            size="large"
            className="w-full max-w-[320px] sm:w-auto"
          >
            <Icon name="download" size={18} strokeWidth={2} />
            Download for Mac
          </GlossLink>
          <GlossLink
            href={REPO_URL}
            variant="quiet"
            size="large"
            className="w-full max-w-[320px] sm:w-auto"
          >
            <Icon name="github" size={18} />
            View on GitHub
          </GlossLink>
        </div>

        <p className="mt-4 text-[13px] text-ink-2">
          {release ? (
            <>
              Version {release.version} · {formatMegabytes(release.dmg.size)}
              <span aria-hidden="true" className="max-sm:hidden">
                {" "}
                ·{" "}
              </span>
              <br className="sm:hidden" />
            </>
          ) : null}
          {REQUIREMENTS}
        </p>
        <PlatformNote className="mt-1.5" />
      </div>
    </section>
  );
}
