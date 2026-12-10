"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type ExampleTabsProps = {
  tabs: { id: string; title: string }[];
  /** One server-rendered panel per tab, in the same order. */
  panels: ReactNode[];
};

/**
 * Tabs following the WAI-ARIA pattern: arrow keys, Home and End move between tabs and select
 * them; Tab moves into the panel. Every panel is in the page; the others are just hidden.
 */
export function ExampleTabs({ tabs, panels }: ExampleTabsProps) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  function select(index: number) {
    const next = (index + tabs.length) % tabs.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: tabs.length - 1,
    };
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
  }

  return (
    <div>
      <div className="-mx-5 [scrollbar-width:none] overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div
          role="tablist"
          aria-label="Kinds of math"
          className="mx-auto flex w-max gap-1 rounded-full p-1 well"
        >
          {tabs.map((tab, index) => {
            const selected = index === active;
            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={onKeyDown}
                className={`relative isolate h-9 rounded-full px-4 text-[14px] whitespace-nowrap ${
                  selected ? "font-semibold text-ink" : "font-medium text-ink-2 hover:text-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 -z-10 rounded-full raised-low transition-opacity duration-150 ease-out ${
                    selected ? "opacity-100" : "opacity-0"
                  }`}
                />
                {tab.title}
              </button>
            );
          })}
        </div>
      </div>

      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={index !== active}
          className="mt-8 animate-[fade-in_200ms_ease-out_both]"
        >
          {panels[index]}
        </div>
      ))}
    </div>
  );
}
