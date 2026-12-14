"use client";

import { m, useTransform, type MotionValue } from "motion/react";
import { clamp01, easeInOut, easeOut } from "@/components/glyph/pose";
import { Icon } from "@/components/ui/Icon";
import { LICENSE_URL, REPO_URL } from "@/lib/site";

/*
 * The proof beside each fact: a small working scene that shows the claim instead of repeating
 * it. Each one runs on its fact's own clock `u` (0 halfway to the fact, 0.5 at its centre, 1
 * halfway past), so it plays forward as the visitor scrolls in and rewinds as they scroll back.
 * With Reduce Motion or without JavaScript the clock is fixed at its end and the scene is still.
 */

/** The part of a clock between `a` and `b`, as 0–1. */
const seg = (u: number, a: number, b: number) => clamp01((u - a) / (b - a));

type ProofProps = { u: MotionValue<number> };

/** Offline: the Wi‑Fi goes off, then a sum is typed and answered anyway. */
const SUM = "int_0^pi sin(x) dx";

export function OfflineProof({ u }: ProofProps) {
  const off = useTransform(u, (v) => easeInOut(seg(v, 0.26, 0.38)));
  const on = useTransform(off, (o) => 1 - o);
  const knob = useTransform(off, (o) => `${((1 - o) * 18).toFixed(2)}px`);
  const status = useTransform(off, (o): string => (o > 0.5 ? "Off" : "Connected"));
  const typed = useTransform(u, (v) => SUM.slice(0, Math.round(seg(v, 0.42, 0.6) * SUM.length)));
  const answer = useTransform(u, (v) => easeOut(seg(v, 0.62, 0.7)));
  const answerY = useTransform(answer, (a) => `${((1 - a) * 10).toFixed(2)}px`);
  const answerBlur = useTransform(answer, (a) => `blur(${((1 - a) * 6).toFixed(2)}px)`);
  const local = useTransform(u, (v) => seg(v, 0.7, 0.78));

  return (
    <div className="st-proof-body">
      <div className="st-tile">
        <span className="st-tile-icon">
          <m.span className="st-tile-icon-on" style={{ opacity: on }} />
          <Icon name="wifi" size={20} strokeWidth={2} className="relative" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-semibold text-ink">Wi‑Fi</span>
          <m.span className="block text-[12.5px] text-ink-3">{status}</m.span>
        </span>
        <span className="st-switch">
          <m.span className="st-switch-on" style={{ opacity: on }} />
          <m.span className="st-switch-knob" style={{ x: knob }} />
        </span>
      </div>

      <div className="st-bar">
        <div className="flex items-center gap-2.5 font-mono text-[14px] text-ink">
          <span className="font-display text-[17px] font-semibold text-orange" aria-hidden="true">
            ƒ
          </span>
          <span className="min-w-0 truncate">
            <m.span>{typed}</m.span>
            <span className="wb-caret" />
          </span>
        </div>
        <div className="mt-3 h-px bg-line" />
        <m.div
          className="mt-3 font-display text-[40px] leading-none font-semibold tracking-[-0.03em] text-ink"
          style={{ opacity: answer, y: answerY, filter: answerBlur }}
        >
          2
        </m.div>
      </div>

      <m.p
        className="flex items-center gap-2 text-[13.5px] font-medium text-ink-2"
        style={{ opacity: local }}
      >
        <Icon name="check" size={16} strokeWidth={2.2} className="text-accent-text" />
        Answered on this Mac, with the Wi‑Fi off
      </m.p>
    </div>
  );
}

/** Native: the app comes apart into the layers it is made of. */
const LAYERS = [
  { name: "C++17 engine", note: "the algebra", molten: true },
  { name: "AppKit", note: "windows, menus" },
  { name: "SwiftUI", note: "the views" },
];

export function NativeProof({ u }: ProofProps) {
  const spread = useTransform(u, (v) => easeInOut(seg(v, 0.2, 0.55)));
  // The labels come in once the plates are far enough apart to be told apart.
  const tags = useTransform(spread, (s) => seg(s, 0.55, 1));
  const chips = useTransform(u, (v) => seg(v, 0.52, 0.64));
  return (
    <div className="st-proof-body items-center">
      <div className="st-iso-frame" aria-hidden="true">
        <div className="st-iso">
          {LAYERS.map((layer, k) => (
            <Plate key={layer.name} layer={layer} k={k} spread={spread} />
          ))}
        </div>
        {LAYERS.map((layer, k) => (
          <PlateTag key={layer.name} layer={layer} k={k} spread={spread} tags={tags} />
        ))}
      </div>
      <m.ul className="flex flex-wrap justify-center gap-2" style={{ opacity: chips }}>
        <li className="st-chip">No Electron</li>
        <li className="st-chip">No web view</li>
      </m.ul>
    </div>
  );
}

/** How far plate `k` stands above the first, in px along the stack. */
const lift = (k: number, spread: number) => k * (12 + 46 * spread);

function Plate({
  layer,
  k,
  spread,
}: {
  layer: (typeof LAYERS)[number];
  k: number;
  spread: MotionValue<number>;
}) {
  const transform = useTransform(spread, (s) => `translateZ(${lift(k, s).toFixed(2)}px)`);
  return (
    <m.div
      className={`st-plate ${layer.molten ? "st-plate--molten" : ""}`}
      style={{ transform, zIndex: k }}
    >
      <span className="sr-only">{layer.name}</span>
    </m.div>
  );
}

/**
 * A plate's name, flat on the page beside its right corner, with a leader to it. It sits outside
 * the 3D scene (text in it is skewed, and hidden by the layers' depth sorting); CSS places it where
 * the scene draws that corner, from the plate's lift.
 */
function PlateTag({
  layer,
  k,
  spread,
  tags,
}: {
  layer: (typeof LAYERS)[number];
  k: number;
  spread: MotionValue<number>;
  tags: MotionValue<number>;
}) {
  const d = useTransform(spread, (s) => lift(k, s));
  return (
    <m.span className="st-plate-tag" style={{ "--d": d, opacity: tags } as never}>
      <span className="st-plate-label">
        <span className="block text-[13px] font-semibold tracking-[-0.01em] text-ink sm:text-[14px]">
          {layer.name}
        </span>
        <span className="block text-[11.5px] text-ink-3 sm:text-[12px]">{layer.note}</span>
      </span>
    </m.span>
  );
}

/** Size: the real download, and its hash checked before it installs. */
export type DownloadFacts = {
  /** Release asset name, e.g. Scalar-1.1.2-arm64.dmg. */
  file: string;
  /** Size in MB, when known. */
  megabytes: number | null;
  sha256: string | null;
};

const HEX = "0123456789abcdef";

export function SizeProof({ u, download }: ProofProps & { download: DownloadFacts }) {
  const fill = useTransform(u, (v) => easeOut(seg(v, 0.2, 0.5)));
  const counter = useTransform(fill, (f) =>
    download.megabytes
      ? `${(f * download.megabytes).toFixed(1)} of ${download.megabytes.toFixed(1)} MB`
      : `${Math.round(f * 100)}%`,
  );
  const state = useTransform(fill, (f): string => (f >= 0.999 ? "Downloaded" : "Downloading"));
  const hashShown = useTransform(u, (v) => seg(v, 0.5, 0.56));
  const short = download.sha256
    ? `${download.sha256.slice(0, 10)}…${download.sha256.slice(-6)}`
    : null;
  // Hex that settles left to right into the real hash, the same way at every scroll position.
  const hash = useTransform(u, (v) => {
    if (!short) return "";
    const settle = seg(v, 0.54, 0.68);
    const step = Math.floor(v * 90);
    return [...short]
      .map((ch, k) => {
        if (ch === "…" || k / short.length < settle) return ch;
        return HEX[(k * 7 + step * 13 + k * step) % 16]!;
      })
      .join("");
  });
  const verified = useTransform(u, (v) => easeOut(seg(v, 0.68, 0.74)));
  const verifiedScale = useTransform(verified, (s) => 0.8 + s * 0.2);

  return (
    <div className="st-proof-body">
      <div className="st-file">
        <span className="st-file-icon">
          <Icon name="disk" size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-mono text-[13px] text-ink">{download.file}</span>
          <span className="st-progress-track mt-2.5 block">
            <m.span className="st-progress-fill" style={{ scaleX: fill }} />
          </span>
          <span className="mt-2 flex justify-between font-system text-[12px] text-ink-3 tabular-nums">
            <m.span>{state}</m.span>
            <m.span>{counter}</m.span>
          </span>
        </span>
      </div>

      <m.div className="st-file" style={{ opacity: hashShown }}>
        <span className="st-file-icon">
          <Icon name="shield" size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-system text-[12px] font-medium text-ink-3">SHA-256</span>
          {short ? (
            <m.span className="mt-1 block truncate font-mono text-[13px] text-ink">{hash}</m.span>
          ) : (
            <span className="mt-1 block text-[13px] text-ink">Checked before it installs</span>
          )}
        </span>
        <m.span className="st-verified" style={{ opacity: verified, scale: verifiedScale }}>
          <Icon name="check" size={14} strokeWidth={2.4} />
          Verified
        </m.span>
      </m.div>
    </div>
  );
}

/**
 * Source: the clone command types itself out; the licence and the code are a click away. The URL
 * goes on a continuation line, as in a real shell, so it never breaks mid-word.
 */
const CLONE = `git clone \\\n  ${REPO_URL}`;

export function SourceProof({ u, onFocusLink }: ProofProps & { onFocusLink?: () => void }) {
  const typed = useTransform(u, (v) =>
    CLONE.slice(0, Math.round(seg(v, 0.18, 0.48) * CLONE.length)),
  );
  const typing = useTransform(u, (v) => (v < 0.5 ? 1 : 0));
  const output = useTransform(u, (v) => seg(v, 0.5, 0.54));
  const next = useTransform(u, (v) => (v >= 0.56 ? 1 : 0));
  return (
    <div className="st-proof-body">
      <div className="st-term" aria-hidden="true">
        <div className="flex items-center gap-1.5 pb-3">
          <span className="st-term-light" />
          <span className="st-term-light" />
          <span className="st-term-light" />
        </div>
        <p className="font-mono text-[11.5px] leading-[1.6] whitespace-pre text-ink sm:text-[12.5px]">
          <span className="text-accent-text">$ </span>
          <m.span>{typed}</m.span>
          <m.span className="wb-caret" style={{ opacity: typing }} />
        </p>
        <m.p
          className="font-mono text-[11.5px] leading-[1.6] text-ink-3 sm:text-[12.5px]"
          style={{ opacity: output }}
        >
          Cloning into &apos;Scalar&apos;...
        </m.p>
        <m.p
          className="font-mono text-[11.5px] leading-[1.6] text-ink sm:text-[12.5px]"
          style={{ opacity: next }}
        >
          <span className="text-accent-text">$ </span>
          <span className="wb-caret" />
        </m.p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {[
          { label: "MIT License", href: LICENSE_URL },
          { label: "Source on GitHub", href: REPO_URL },
        ].map((link) => (
          <li key={link.label}>
            <a href={link.href} onFocus={onFocusLink} className="st-chip st-chip--link">
              {link.label}
              <Icon name="external" size={14} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
