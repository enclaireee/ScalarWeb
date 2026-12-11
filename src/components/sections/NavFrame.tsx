"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatCount } from "@/lib/format";
import { NAV_LINKS, REPO_URL } from "@/lib/site";
import { ThemeSwitch, ThemeToggle } from "./ThemeToggle";

type NavFrameProps = {
  stars: number | null;
};

/** Scrolling down past this point tucks the links away; scrolling up brings them back. */
const COMPACT_AFTER = 480;

/**
 * A floating Liquid Glass toolbar. Like a macOS 26 toolbar it slims down while you read and
 * returns as soon as you scroll back up.
 */
export function NavFrame({ stars }: NavFrameProps) {
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);
  const menuId = useId();

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const down = y > lastY.current + 4;
      const up = y < lastY.current - 4;
      if (down && y > COMPACT_AFTER) setCompact(true);
      else if (up || y <= COMPACT_AFTER) setCompact(false);
      if (down || up) lastY.current = y;
    };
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

  const tucked = compact && !menuOpen;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
      <div
        className={`pointer-events-auto w-full transition-[max-width] duration-500 ease-[var(--ease-glass)] motion-reduce:transition-none ${
          tucked ? "max-w-[300px]" : "max-w-[780px]"
        }`}
      >
        <nav
          aria-label="Main"
          className="glass relative flex h-[52px] items-center gap-1 overflow-hidden rounded-full pr-1.5 pl-4"
        >
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-full py-1 pr-2 font-display text-[18px] font-semibold tracking-[-0.02em] text-ink"
          >
            {/* On the home page the travelling ƒ rests here while the visitor reads the questions. */}
            <span data-glyph="nav-mark" className="grid size-[22px] place-items-center">
              <ScalarMark size={22} weight={1.2} tone="molten" />
            </span>
            Scalar
          </Link>

          <ul
            className={`hidden min-w-0 items-center gap-0.5 transition-opacity duration-300 md:flex ${
              tucked ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
            aria-hidden={tucked || undefined}
          >
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  tabIndex={tucked ? -1 : undefined}
                  className="rounded-full px-3 py-1.5 text-[14px] whitespace-nowrap text-ink-2 hover:bg-line hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <a
              href={REPO_URL}
              tabIndex={tucked ? -1 : undefined}
              aria-hidden={tucked || undefined}
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[14px] text-ink-2 transition-opacity duration-300 hover:bg-line hover:text-ink md:inline-flex ${
                tucked ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <Icon name="github" size={17} />
              <span className="sr-only">GitHub</span>
              {stars !== null ? (
                <span className="text-[13px] tabular-nums">
                  {formatCount(stars)}
                  <span className="sr-only"> stars</span>
                </span>
              ) : null}
            </a>
            <ThemeSwitch />
            <ButtonLink href="/download" size="small" className="h-9 px-4">
              Download
            </ButtonLink>
            <button
              type="button"
              className="inline-flex size-9 items-center justify-center rounded-full text-ink hover:bg-line md:hidden"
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
          className="glass relative mt-2 rounded-[26px] p-3 md:hidden"
        >
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-[14px] px-3 py-3 font-display text-[19px] text-ink hover:bg-line"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={REPO_URL}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-[14px] px-3 py-3 font-display text-[19px] text-ink hover:bg-line"
              >
                GitHub
                {stars !== null ? (
                  <span className="font-sans text-[14px] text-ink-2 tabular-nums">
                    {formatCount(stars)} stars
                  </span>
                ) : null}
              </a>
            </li>
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-line px-3 pt-3">
            <span className="text-[14px] text-ink-2">Appearance</span>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
