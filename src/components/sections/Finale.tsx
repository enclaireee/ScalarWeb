import Image from "next/image";
import type { CSSProperties } from "react";
import plateDark from "@/assets/brand/scalar-plate-dark.png";
import plateLight from "@/assets/brand/scalar-plate-light.png";
import { AppIcon } from "@/components/brand/AppIcon";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatMegabytes } from "@/lib/format";
import { getLatestRelease } from "@/lib/github";
import { LATEST_RELEASE_URL, REQUIREMENTS, SHORT_TAGLINE } from "@/lib/site";

/**
 * The close. The ƒ that travelled the page drops from the nav onto the app icon's plate and
 * becomes the icon: what the visitor downloads. Without the live glass the finished icon shows.
 */
export async function Finale() {
  const release = await getLatestRelease();
  const meta = release
    ? `Version ${release.version} · ${formatMegabytes(release.dmg.size)} · ${REQUIREMENTS}`
    : `Free and open source · ${REQUIREMENTS}`;

  return (
    <section
      id="download"
      aria-labelledby="download-title"
      data-glyph-section="finale"
      className="relative isolate overflow-hidden px-6 pt-14 pb-20 text-center sm:pt-28 sm:pb-28"
    >
      {/* The close, as one wave: the plate (where the ƒ lands) leads, the promise follows, then
          the buttons; the meta line only fades. The plate holds still: the ƒ lands on its live
          position, and a bobbing target would make it chase. */}
      <div data-reveal className="mx-auto w-fit">
        <div>
          <div
            data-glyph="finale-plate"
            className="relative size-[148px] drop-shadow-[0_36px_48px_rgba(255,106,16,0.32)] sm:size-[208px]"
          >
            <Image
              src={plateLight}
              alt=""
              sizes="(min-width: 640px) 208px, 148px"
              className="absolute inset-0 dark:hidden"
            />
            <Image
              src={plateDark}
              alt=""
              sizes="(min-width: 640px) 208px, 148px"
              className="absolute inset-0 hidden dark:block"
            />
            <AppIcon
              size={208}
              className="glyph-still absolute! inset-0 size-full! [&_img]:size-full"
            />
          </div>
        </div>
      </div>
      <h2
        id="download-title"
        data-reveal
        style={{ "--i": 1 } as CSSProperties}
        className="mx-auto mt-10 max-w-[12ch] text-[clamp(44px,7vw,96px)] leading-[0.98] font-semibold tracking-[-0.045em] text-ink sm:mt-12"
      >
        {SHORT_TAGLINE}
      </h2>
      <div
        data-reveal
        style={{ "--i": 2 } as CSSProperties}
        className="mt-10 flex flex-wrap justify-center gap-3"
      >
        <ButtonLink href={release ? release.dmg.url : LATEST_RELEASE_URL} size="large">
          <Icon name="download" size={18} strokeWidth={2} />
          Download for Mac
        </ButtonLink>
        <ButtonLink href="/changelog" variant="glass" size="large">
          What’s new
        </ButtonLink>
      </div>
      <p
        data-reveal="fade"
        style={{ "--i": 3 } as CSSProperties}
        className="mt-5 text-[14px] text-ink-3"
      >
        {meta}
      </p>
    </section>
  );
}
