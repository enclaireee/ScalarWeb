"use client";

import { useEffect, useSyncExternalStore, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";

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

function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const dark = theme === "dark" || (theme === "system" && matchMedia(DARK_QUERY).matches);
  root.classList.toggle("dark", dark);
}

/** The boot script and `apply` keep `data-theme` on <html> current; React reads it from there. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/**
 * A small segmented control: System, Light, Dark. The page follows the system by default; a
 * choice is remembered on this device.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => null);

  useEffect(() => {
    if (theme !== "system") return;
    const media = matchMedia(DARK_QUERY);
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  function choose(next: Theme) {
    apply(next);
    try {
      if (next === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice still applies to this page.
    }
  }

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
            className={`inline-flex size-[26px] items-center justify-center rounded-full ${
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
