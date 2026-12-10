import { AppIcon } from "@/components/brand/AppIcon";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatMegabytes } from "@/lib/format";
import { getLatestRelease } from "@/lib/github";
import { LATEST_RELEASE_URL, REQUIREMENTS, SHORT_TAGLINE } from "@/lib/site";

export async function Finale() {
  const release = await getLatestRelease();
  const meta = release
    ? `Version ${release.version} · ${formatMegabytes(release.dmg.size)} · ${REQUIREMENTS}`
    : `Free and open source · ${REQUIREMENTS}`;

  return (
    <section
      id="download"
      aria-labelledby="download-title"
      className="relative isolate overflow-hidden px-6 pt-20 pb-36 text-center sm:pt-28 sm:pb-48"
    >
      <div data-reveal className="mx-auto w-fit">
        <div className="float">
          <AppIcon size={208} className="drop-shadow-[0_36px_48px_rgba(255,106,16,0.32)]" />
        </div>
      </div>
      <h2
        id="download-title"
        data-reveal
        className="mx-auto mt-12 max-w-[12ch] text-[clamp(44px,7vw,96px)] leading-[0.98] font-semibold tracking-[-0.045em] text-ink"
      >
        {SHORT_TAGLINE}
      </h2>
      <div data-reveal className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href={release ? release.dmg.url : LATEST_RELEASE_URL} size="large">
          <Icon name="download" size={18} strokeWidth={2} />
          Download for Mac
        </ButtonLink>
        <ButtonLink href="/changelog" variant="glass" size="large">
          What’s new
        </ButtonLink>
      </div>
      <p data-reveal className="mt-5 text-[14px] text-ink-3">
        {meta}
      </p>
    </section>
  );
}
