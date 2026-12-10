/** Compact inline keycap for hints like ⌘ ↩ (MiniKeycap). */
export function MiniKeycap({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-[22px] min-w-[23px] items-center justify-center rounded-[5px] border-[0.5px] border-hairline bg-surface px-[6px] font-sans text-[11.5px] leading-none font-medium text-ink-2 shadow-[0_1px_0_var(--shadow-contact)]">
      {children}
    </kbd>
  );
}
