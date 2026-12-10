import Link from "next/link";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { BUILD_FROM_SOURCE_URL, LICENSE_URL, RELEASES_URL, REPO_URL } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/download", label: "Download" },
  { href: "/changelog", label: "Changelog" },
  { href: REPO_URL, label: "GitHub" },
  { href: RELEASES_URL, label: "Releases" },
  { href: BUILD_FROM_SOURCE_URL, label: "Build from source" },
];

export function Footer() {
  return (
    <footer className="px-5 pb-10 sm:px-8">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-8 border-t border-line pt-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <ScalarMark size={22} weight={1.2} tone="molten" />
          <p className="text-[14px] text-ink-2">
            Free and open source under the{" "}
            <a
              href={LICENSE_URL}
              className="text-ink underline decoration-line-strong hover:decoration-ink"
            >
              MIT License
            </a>
            .
          </p>
        </div>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
            {LINKS.map((link) => (
              <li key={link.href}>
                {link.href.startsWith("/") ? (
                  <Link href={link.href} className="text-ink-2 hover:text-ink">
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.href} className="text-ink-2 hover:text-ink">
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
