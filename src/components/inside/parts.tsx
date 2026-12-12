import type { StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { Keycap } from "@/components/ui/Keycap";

/** A callout on a window: a point in the screenshot (fractions of its size) and what is there. */
export type Pin = {
  x: number;
  y: number;
  label: string;
  /** Which side of the point the label sits on. */
  side: Side;
  /** On phones, where the window is small: another side, or no callout at all. */
  phone?: Side | "hidden";
};

type Side = "left" | "right" | "top" | "bottom";

export type Chapter = {
  id: string;
  name: string;
  /** Name in the dock: the full name on wide screens, `short` on phones. */
  tab: string;
  short: string;
  text: string;
  keys?: { label: string; span?: number }[];
  image: StaticImageData;
  alt: string;
  pins: Pin[];
  /** Width of the window in the scene, as a share of the widest (the Workbench). */
  width: number;
};

/**
 * The callouts on a window. They sit in the screenshot's own coordinates, so they stay on their
 * feature at any size; CSS brings them in one after another while the window is in focus.
 */
export function Pins({ pins }: { pins: Pin[] }) {
  return (
    <span aria-hidden="true" className="in-pins">
      {pins.map((pin, index) => (
        <span
          key={pin.label}
          data-side={pin.side}
          data-phone={pin.phone}
          className="in-pin"
          style={{ "--x": pin.x, "--y": pin.y, "--j": index } as CSSProperties}
        >
          <span className="in-pin-dot" />
          <span className="in-pin-label">{pin.label}</span>
        </span>
      ))}
    </span>
  );
}

/** A chapter's name, its keys and its one sentence. The callouts are read out with it. */
export function CaptionText({
  chapter,
  headingId,
  as: Heading = "h3",
}: {
  chapter: Chapter;
  headingId: string;
  as?: "h3" | "p";
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
        <Heading
          id={headingId}
          className="font-display text-[clamp(26px,2.5vw,38px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink"
        >
          {chapter.name}
        </Heading>
        {chapter.keys ? (
          <span aria-hidden="true" className="flex gap-1.5">
            {chapter.keys.map((key) => (
              <Keycap key={key.label} size={11.5} span={key.span}>
                {key.label}
              </Keycap>
            ))}
          </span>
        ) : null}
      </div>
      <p className="mt-2.5 text-[15.5px] leading-[1.55] text-ink-2 lg:text-[16.5px]">
        {chapter.text}
      </p>
      <span className="sr-only">
        {chapter.alt} Marked on the window: {chapter.pins.map((pin) => pin.label).join("; ")}.
      </span>
    </>
  );
}
