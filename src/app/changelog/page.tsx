import type { Metadata } from "next";
import { InlineMarkdown } from "@/components/changelog/InlineMarkdown";
import { Icon } from "@/components/ui/Icon";
import { getChangelog, type ListItem } from "@/lib/changelog";
import { formatReleaseDate } from "@/lib/format";
import { CHANGELOG_SOURCE_URL, RELEASES_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Every notable change to Scalar, release by release.",
  alternates: { canonical: "/changelog" },
  openGraph: {
    title: "Scalar Changelog",
    description: "Every notable change to Scalar, release by release.",
    url: "/changelog",
  },
};

export default async function ChangelogPage() {
  const releases = await getChangelog();

  return (
    <div className="px-5 pt-36 pb-28 sm:px-8 sm:pt-44">
      <header className="mx-auto max-w-[1040px]">
        <h1 className="text-[clamp(48px,7vw,84px)] leading-[0.98] font-semibold tracking-[-0.045em] text-ink">
          Changelog
        </h1>
        <p className="mt-5 max-w-[60ch] text-[16.5px] leading-relaxed text-ink-2">
          Every notable change to Scalar, from{" "}
          <a href={CHANGELOG_SOURCE_URL} className="font-medium text-accent-text hover:underline">
            CHANGELOG.md
          </a>
          . The format is based on{" "}
          <a
            href="https://keepachangelog.com/en/1.1.0/"
            className="font-medium text-accent-text hover:underline"
          >
            Keep a Changelog
          </a>
          , and Scalar follows{" "}
          <a
            href="https://semver.org/spec/v2.0.0.html"
            className="font-medium text-accent-text hover:underline"
          >
            Semantic Versioning
          </a>
          .
        </p>
      </header>

      {releases ? (
        <ol className="mx-auto mt-16 max-w-[1040px] border-t border-line">
          {releases.map((release) => {
            const unreleased = release.id === "unreleased";
            return (
              <li
                key={release.id}
                id={release.id}
                aria-labelledby={`${release.id}-title`}
                className="scroll-mt-24 border-b border-line py-10 sm:py-14"
              >
                <article className="grid gap-6 md:grid-cols-[240px_minmax(0,1fr)] md:gap-12">
                  <header className="flex flex-col items-start gap-2 md:sticky md:top-28 md:self-start">
                    <h2
                      id={`${release.id}-title`}
                      className="font-display text-[clamp(32px,4vw,48px)] leading-none font-semibold tracking-[-0.04em] text-ink"
                    >
                      <a href={`#${release.id}`} className="hover:underline">
                        {unreleased ? (
                          <span className="inline-block rounded-full bg-accent-wash px-3 py-1 align-middle text-[15px] font-semibold tracking-normal text-accent-text">
                            Unreleased
                          </span>
                        ) : (
                          release.version
                        )}
                      </a>
                    </h2>
                    {unreleased ? (
                      <span className="text-[14px] text-ink-2">
                        On the main branch, not in a release yet
                      </span>
                    ) : null}
                    {release.date ? (
                      <time dateTime={release.date} className="text-[14px] text-ink-2">
                        {formatReleaseDate(release.date)}
                      </time>
                    ) : null}
                    {unreleased ? null : (
                      <a
                        href={`${RELEASES_URL}/tag/${release.id}`}
                        className="mt-1 inline-flex items-center gap-1 text-[13.5px] font-medium text-accent-text hover:underline"
                      >
                        Release on GitHub
                        <Icon name="external" size={13} />
                      </a>
                    )}
                  </header>

                  <div className="max-w-[62ch] space-y-8">
                    {release.groups.length === 0 ? (
                      <p className="text-[15px] leading-relaxed text-ink-2">
                        Nothing new on the main branch since the last release.
                      </p>
                    ) : null}
                    {release.groups.map((group) => (
                      <div key={group.title}>
                        <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
                          {group.title}
                        </h3>
                        {group.notes.map((note, index) => (
                          <p key={index} className="mt-3 text-[15px] leading-relaxed text-ink-2">
                            <InlineMarkdown nodes={note} />
                          </p>
                        ))}
                        <ChangeList items={group.items} className="mt-3" />
                      </div>
                    ))}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="glass relative mx-auto mt-16 max-w-[1040px] rounded-[28px] p-8 text-[15px] text-ink-2">
          The changelog couldn’t be loaded from GitHub right now.{" "}
          <a href={CHANGELOG_SOURCE_URL} className="font-medium text-accent-text hover:underline">
            Read CHANGELOG.md on GitHub
          </a>
          .
        </div>
      )}
    </div>
  );
}

function ChangeList({ items, className = "" }: { items: ListItem[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {items.map((item, index) => (
        <li
          key={index}
          className="relative pl-5 text-[15px] leading-relaxed text-ink-2 before:absolute before:top-[0.7em] before:left-1 before:size-1.5 before:rounded-full before:bg-ink-3"
        >
          <InlineMarkdown nodes={item.content} />
          <ChangeList items={item.children} className="mt-2.5" />
        </li>
      ))}
    </ul>
  );
}
