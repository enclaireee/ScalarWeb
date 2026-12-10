import { ScalarAppIcon } from "@/components/brand/ScalarAppIcon";
import { CopyButton } from "@/components/ui/CopyButton";
import { GlossLink } from "@/components/ui/GlossButton";
import { Icon } from "@/components/ui/Icon";
import { Raised } from "@/components/ui/Raised";
import { Well } from "@/components/ui/Well";
import { formatMegabytes, formatReleaseDate } from "@/lib/format";
import { getLatestRelease } from "@/lib/github";
import { BUILD_FROM_SOURCE_URL, LATEST_RELEASE_URL, RELEASES_URL } from "@/lib/site";
import { PlatformNote } from "./PlatformNote";

type DownloadCardProps = {
  /** Heading level for the card title, so it fits the page outline. */
  headingLevel?: "h2" | "h3";
  className?: string;
};

/**
 * The latest DMG in one click, with version, release date, size and SHA-256 from GitHub.
 * If the API can't be reached, the buttons point at the latest release page and the version,
 * size and checksum are left out rather than shown stale.
 */
export async function DownloadCard({ headingLevel = "h2", className = "" }: DownloadCardProps) {
  const release = await getLatestRelease();
  const Heading = headingLevel;
  const date = release ? formatReleaseDate(release.publishedAt) : null;

  return (
    <Raised
      as="section"
      aria-label="Download Scalar"
      className={`rounded-[22px] p-6 sm:p-8 ${className}`}
    >
      <div className="flex items-center gap-4">
        <ScalarAppIcon
          size={56}
          className="shrink-0 drop-shadow-[0_6px_10px_rgba(23,29,82,0.22)]"
        />
        <div className="min-w-0">
          <Heading className="text-[20px] leading-tight font-semibold tracking-[-0.02em] text-ink">
            {release ? `Scalar ${release.version}` : "Scalar for Mac"}
          </Heading>
          <p className="mt-1 text-[13.5px] text-ink-2">
            {release && date ? `Released ${date}` : "Free and open source"}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <GlossLink
          href={release ? release.dmg.url : LATEST_RELEASE_URL}
          size="large"
          className="w-full sm:w-auto"
        >
          <Icon name="download" size={18} strokeWidth={2} />
          Download for Mac
        </GlossLink>
        {release?.zip ? (
          <GlossLink
            href={release.zip.url}
            variant="quiet"
            size="large"
            className="w-full sm:w-auto"
          >
            ZIP archive
            <span className="font-normal text-ink-2">{formatMegabytes(release.zip.size)}</span>
          </GlossLink>
        ) : null}
      </div>

      <p className="mt-3 text-[13px] text-ink-2">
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
        <Well className="mt-5 flex items-center gap-3 rounded-[12px] py-2.5 pr-2 pl-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-semibold tracking-[0.02em] text-ink-2">
              SHA-256 <span className="font-normal">(.dmg)</span>
            </p>
            <p className="mt-0.5 font-mono text-[12px] leading-snug break-all text-ink">
              {release.dmg.sha256}
            </p>
          </div>
          <CopyButton text={release.dmg.sha256} label="Copy the SHA-256 checksum" />
        </Well>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px]">
        <a href={RELEASES_URL} className="font-medium text-accent-text hover:underline">
          All releases
        </a>
        <a href={BUILD_FROM_SOURCE_URL} className="font-medium text-accent-text hover:underline">
          Intel Mac? Build from source
        </a>
      </div>
    </Raised>
  );
}
