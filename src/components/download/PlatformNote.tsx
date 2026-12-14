"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

type PlatformNoteProps = {
  className?: string;
};

/**
 * "Scalar is a Mac app." Shown only when the visitor isn't on a Mac: the inline head script sets
 * `data-platform` on <html> before the first paint, so the note never shifts the layout.
 * Sharing uses the system share sheet where there is one, otherwise it copies the link.
 */
export function PlatformNote({ className = "" }: PlatformNoteProps) {
  const [status, setStatus] = useState<"idle" | "copied">("idle");

  async function share() {
    const url = window.location.origin + "/download";
    const data = { title: "Scalar for Mac", url };
    try {
      if (navigator.share && navigator.canShare?.(data)) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      // The visitor closed the share sheet; nothing to do.
    }
  }

  return (
    <p className={`platform-note text-[13px] text-ink-2 ${className}`}>
      Scalar is a Mac app.{" "}
      <button
        type="button"
        onClick={share}
        className="inline-flex press items-center gap-1 rounded-[4px] font-medium text-accent-text underline-offset-2 hover:underline"
      >
        <Icon name="share" size={14} />
        Send yourself the link
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "copied" ? "Link copied" : ""}
      </span>
      {status === "copied" ? (
        <span aria-hidden="true" className="ml-1.5 text-ink-3">
          Copied
        </span>
      ) : null}
    </p>
  );
}
