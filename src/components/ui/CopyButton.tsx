"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

type CopyButtonProps = {
  text: string;
  /** Accessible name, e.g. "Copy SHA-256 checksum". */
  label: string;
  className?: string;
};

/** Copies `text` and confirms with a check for a moment. Announces the result politely. */
export function CopyButton({ text, label, className = "" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-line hover:text-ink ${className}`}
    >
      <Icon
        name={copied ? "check" : "copy"}
        size={16}
        className={copied ? "text-accent-text" : ""}
      />
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
