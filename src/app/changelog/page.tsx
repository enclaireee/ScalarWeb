import type { Metadata } from "next";
import { AmbientLight } from "@/components/brand/AmbientLight";
import { InlineMarkdown } from "@/components/changelog/InlineMarkdown";
import { Icon } from "@/components/ui/Icon";
import { Raised } from "@/components/ui/Raised";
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
    <div className="relative isolate px-5 pt-16 pb-28 sm:px-8 sm:pt-24">
      <div aria-hidden="true" className="absolute inset-x-0 -top-14 -z-10 h-[520px]">
        <AmbientLight />
      </div>

      <header className="mx-auto max-w-[880px]">
        <h1 className="text-[40px] leading-tight font-semibold tracking-[-0.03em] text-ink sm:text-[48px]">
          Changelog
        </h1>
        <p className="mt-3 max-w-[60ch] text-[16.5px] leading-relaxed text-ink-2">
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
        <ol className="mx-auto mt-14 max-w-[880px] space-y-6">
          {releases.map((release) => {
            const unreleased = release.id === "unreleased";
            return (
              <Raised
                as="li"
                key={release.id}
                id={release.id}
                aria-labelledby={`${release.id}-title`}
                className="scroll-mt-20 rounded-[22px] p-6 sm:p-9"
              >
                <article>
                  <header className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                    <h2
                      id={`${release.id}-title`}
                      className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink"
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
                        className="ml-auto inline-flex items-center gap-1 text-[13.5px] font-medium text-accent-text hover:underline"
                      >
                        Release on GitHub
                        <Icon name="external" size={13} />
                      </a>
                    )}
                  </header>

                  {release.groups.length === 0 ? (
                    <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
                      Nothing new on the main branch since the last release.
                    </p>
                  ) : null}
                  <div className="mt-6 space-y-7 empty:hidden">
                    {release.groups.map((group) => (
                      <div key={group.title}>
                        <h3 className="text-[13px] font-semibold tracking-[0.04em] text-ink-2 uppercase">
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
              </Raised>
            );
          })}
        </ol>
      ) : (
        <Raised className="mx-auto mt-14 max-w-[880px] rounded-[22px] p-8 text-[15px] text-ink-2">
          The changelog couldn’t be loaded from GitHub right now.{" "}
          <a href={CHANGELOG_SOURCE_URL} className="font-medium text-accent-text hover:underline">
            Read CHANGELOG.md on GitHub
          </a>
          .
        </Raised>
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
