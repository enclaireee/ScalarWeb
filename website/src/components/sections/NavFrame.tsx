"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { GlossLink } from "@/components/ui/GlossButton";
import { Icon } from "@/components/ui/Icon";
import { formatCount } from "@/lib/format";
import { NAV_LINKS, REPO_URL } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

type NavFrameProps = {
  stars: number | null;
};

/** Distance scrolled before the bar gets its translucent surface and hairline. */
const SURFACE_AFTER = 24;

export function NavFrame({ stars }: NavFrameProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SURFACE_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const showSurface = scrolled || menuOpen;

  return (
    <header className="sticky top-0 z-50">
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b-[0.5px] border-hairline bg-[color-mix(in_srgb,var(--canvas)_80%,transparent)] backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-300 ease-out motion-reduce:duration-150 ${
          showSurface ? "opacity-100" : "opacity-0"
        }`}
      />
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-14 max-w-[1120px] items-center gap-6 px-5 sm:px-8"
      >
        <Link
          href="/"
          className="-ml-1 flex items-center gap-2 rounded-[8px] px-1 py-1 text-[15.5px] font-semibold tracking-[-0.02em] text-ink"
        >
          <ScalarMark size={19} weight={1.15} className="text-accent" />
          Scalar
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-[7px] px-2.5 py-1.5 text-[13.5px] text-ink-2 hover:text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2.5">
          <a
            href={REPO_URL}
            className="hidden items-center gap-1.5 rounded-[7px] px-2 py-1.5 text-[13.5px] text-ink-2 hover:text-ink md:inline-flex"
          >
            <Icon name="github" size={17} />
            <span>GitHub</span>
            {stars !== null ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-quiet px-1.5 py-px text-[12px] text-ink-2 tabular-nums">
                <Icon name="star" size={11} strokeWidth={2} />
                <span className="sr-only">,</span>
                {formatCount(stars)}
                <span className="sr-only"> stars</span>
              </span>
            ) : null}
          </a>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
          <GlossLink href="/download" size="small">
            Download
          </GlossLink>
          <button
            type="button"
            className="-mr-1.5 inline-flex size-9 items-center justify-center rounded-[8px] text-ink md:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={20} />
          </button>
        </div>
      </nav>

      <div
        id={menuId}
        hidden={!menuOpen}
        className="relative border-b-[0.5px] border-hairline px-5 pt-1 pb-5 md:hidden"
      >
        <ul className="flex flex-col">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-[8px] px-1 py-2.5 text-[16px] text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href={REPO_URL}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 rounded-[8px] px-1 py-2.5 text-[16px] text-ink"
            >
              GitHub
              {stars !== null ? (
                <span className="text-[13px] text-ink-2 tabular-nums">
                  {formatCount(stars)} stars
                </span>
              ) : null}
            </a>
          </li>
        </ul>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[14px] text-ink-2">Appearance</span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
