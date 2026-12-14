"use client";

import { useEffect, useSyncExternalStore, type KeyboardEvent, type MouseEvent } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { EASE_GLASS } from "@/lib/motion";

type Theme = "system" | "light" | "dark";

const OPTIONS: { value: Theme; label: string; icon: IconName }[] = [
  { value: "system", label: "Match system appearance", icon: "display" },
  { value: "light", label: "Light appearance", icon: "sun" },
  { value: "dark", label: "Dark appearance", icon: "moon" },
];

const STORAGE_KEY = "scalar-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function readTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return value === "light" || value === "dark" ? value : "system";
}

/** The browser's own chrome (the status bar and tab strip on a phone) for each appearance. */
const CHROME = { light: "#F4F5F7", dark: "#0B0C0E" };

/**
 * Tints the browser's chrome to the chosen appearance. The page declares one theme-color per
 * system appearance; a choice made here points both at the chosen colour, and "system" restores
 * them, so a dark page never sits under a light status bar.
 */
function syncChrome(theme: Theme) {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const forDark = (meta.media || "").includes("dark");
    meta.content = theme === "system" ? CHROME[forDark ? "dark" : "light"] : CHROME[theme];
  });
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const dark = theme === "dark" || (theme === "system" && matchMedia(DARK_QUERY).matches);
  root.classList.toggle("dark", dark);
  syncChrome(theme);
}

/** The boot script and `apply` keep `data-theme` on <html> current; React reads it from there. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** Remembers a choice on this device; "system" forgets it. */
function choose(next: Theme) {
  apply(next);
  try {
    if (next === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage can be unavailable (private mode); the choice still applies to this page.
  }
}

/** While the page follows the system, a change there repaints it. */
function useFollowSystem(theme: Theme | null) {
  useEffect(() => {
    if (theme !== "system") return;
    const media = matchMedia(DARK_QUERY);
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);
}

function readDark() {
  return document.documentElement.classList.contains("dark");
}

function subscribeDark(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/**
 * The header's switch between light and dark. The new appearance spreads as a circle from the
 * button (a View Transition); with Reduce Motion, or without the API, it changes at once.
 */
export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => null);
  const dark = useSyncExternalStore(subscribeDark, readDark, () => null);
  useFollowSystem(theme);
  // A choice remembered from an earlier visit tints the browser's chrome too.
  useEffect(() => syncChrome(readTheme()), []);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next: Theme = readDark() ? "light" : "dark";
    const update = () => choose(next);
    if (
      typeof document.startViewTransition !== "function" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      update();
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(update);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 620,
            easing: EASE_GLASS,
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        // Skipped transitions still apply the update.
      });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      data-needs-js=""
      aria-pressed={dark ?? undefined}
      aria-label="Dark appearance"
      title={dark ? "Switch to light" : "Switch to dark"}
      className="inline-flex size-9 shrink-0 press-icon items-center justify-center rounded-full text-ink-2 hover:bg-line hover:text-ink"
    >
      {/* The moon by day, the sun by night: the icon names where the switch goes. */}
      <Icon name="moon" size={17} className="dark:hidden" />
      <Icon name="sun" size={17} className="hidden dark:block" />
    </button>
  );
}

/**
 * A small segmented control: System, Light, Dark. The page follows the system by default; a
 * choice is remembered on this device.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => null);
  useFollowSystem(theme);

  // One tab stop for the group; arrow keys move between the options (WAI-ARIA radio group).
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = OPTIONS.findIndex((option) => option.value === (theme ?? "system"));
    const next = OPTIONS[(index + step + OPTIONS.length) % OPTIONS.length];
    choose(next.value);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]");
    buttons[OPTIONS.indexOf(next)]?.focus();
  }

  return (
    <div
      role="radiogroup"
      onKeyDown={onKeyDown}
      aria-label="Appearance"
      className="inline-flex h-8 items-center gap-0.5 rounded-full bg-sunken p-[3px] shadow-[inset_0_0_0_0.5px_var(--line)]"
    >
      {OPTIONS.map((option) => {
        const active = theme === option.value;
        const focusable = (theme ?? "system") === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={focusable ? 0 : -1}
            aria-label={option.label}
            title={option.label}
            onClick={() => choose(option.value)}
            className={`inline-flex size-[26px] press-icon items-center justify-center rounded-full ${
              active ? "bg-surface text-ink glass-chip" : "text-ink-3 hover:text-ink"
            }`}
          >
            <Icon name={option.icon} size={14} />
          </button>
        );
      })}
    </div>
  );
}
