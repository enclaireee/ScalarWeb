import Link from "next/link";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { BUILD_FROM_SOURCE_URL, LICENSE_URL, RELEASES_URL, REPO_URL } from "@/lib/site";

const LINKS = [
  { href: REPO_URL, label: "GitHub" },
  { href: RELEASES_URL, label: "Releases" },
  { href: "/changelog", label: "Changelog" },
  { href: BUILD_FROM_SOURCE_URL, label: "Build from source" },
];

export function Footer() {
  return (
    <footer className="border-t-[0.5px] border-hairline">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <ScalarMark size={20} weight={1.15} className="mt-0.5 shrink-0 text-ink-2" />
          <p className="max-w-[420px] text-[13.5px] leading-relaxed text-ink-2">
            Scalar is open-source software released under the{" "}
            <a
              href={LICENSE_URL}
              className="text-ink underline decoration-ink-3 underline-offset-2 hover:decoration-ink"
            >
              MIT License
            </a>
            .
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]">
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
      </div>
    </footer>
  );
}
