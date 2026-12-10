import { ButtonLink } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Icon } from "@/components/ui/Icon";
import { formatMegabytes, formatReleaseDate } from "@/lib/format";
import { getLatestRelease } from "@/lib/github";
import { LATEST_RELEASE_URL } from "@/lib/site";
import { PlatformNote } from "./PlatformNote";

type DownloadCardProps = {
  /** Heading level for the card title, so it fits the page outline. */
  headingLevel?: "h2" | "h3";
  className?: string;
};

/**
 * The latest DMG in one click, with version, release date, size and SHA-256 from GitHub.
 * If the API can't be reached, the button points at the latest release page and the version,
 * size and checksum are left out rather than shown stale.
 */
export async function DownloadCard({ headingLevel = "h2", className = "" }: DownloadCardProps) {
  const release = await getLatestRelease();
  const Heading = headingLevel;
  const date = release ? formatReleaseDate(release.publishedAt) : null;

  return (
    <section
      aria-label="Download Scalar"
      className={`glass relative rounded-[32px] p-6 sm:p-8 ${className}`}
    >
      <div className="flex items-center gap-4">
        <div className="min-w-0">
          <Heading className="text-[22px] leading-tight font-semibold tracking-[-0.025em] text-ink">
            {release ? `Scalar ${release.version}` : "Scalar for Mac"}
          </Heading>
          <p className="mt-1 text-[14px] text-ink-2">
            {release && date ? `Released ${date}` : "Free and open source"}
          </p>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <ButtonLink
          href={release ? release.dmg.url : LATEST_RELEASE_URL}
          size="large"
          className="w-full sm:w-auto"
        >
          <Icon name="download" size={18} strokeWidth={2} />
          Download for Mac
        </ButtonLink>
        {release?.zip ? (
          <ButtonLink
            href={release.zip.url}
            variant="glass"
            size="large"
            className="w-full sm:w-auto"
          >
            ZIP archive
            <span className="font-normal text-ink-3">{formatMegabytes(release.zip.size)}</span>
          </ButtonLink>
        ) : null}
      </div>

      <p className="mt-4 text-[13.5px] text-ink-2">
        {release ? (
          <>
            <span className="font-mono text-[12.5px]">{release.dmg.name}</span>
            {" · "}
            {formatMegabytes(release.dmg.size)}
            {" · "}
          </>
        ) : null}
        macOS 14 or later · Apple Silicon
      </p>
      <PlatformNote className="mt-2" />

      {release?.dmg.sha256 ? (
        <div className="mt-6 flex items-center gap-3 rounded-[18px] bg-sunken py-2.5 pr-2 pl-4 shadow-[inset_0_0_0_0.5px_var(--line)]">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-ink-2">
              SHA-256 <span className="font-normal">(.dmg)</span>
            </p>
            <p className="mt-0.5 font-mono text-[12px] leading-snug break-all text-ink">
              {release.dmg.sha256}
            </p>
          </div>
          <CopyButton text={release.dmg.sha256} label="Copy the SHA-256 checksum" />
        </div>
      ) : null}
    </section>
  );
}
