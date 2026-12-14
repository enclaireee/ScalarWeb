import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { Keycap } from "@/components/ui/Keycap";

/** A note on a window: a point in the screenshot (fractions of its size) and what is there. */
export type Pin = { x: number; y: number; label: string };

export type Chapter = {
  id: string;
  name: string;
  text: string;
  keys?: { label: string; span?: number }[];
  /** A 2× screenshot of the window, cut out with its own corner radius. */
  image: StaticImageData;
  alt: string;
  pins: Pin[];
};

/** Which note is pointed at: "chapter id:note index", or null. */
export type Hot = string | null;

type HotProps = { hot: Hot; onHot: (hot: Hot) => void };

/** The window's size variables: its 1× width, proportions and corner radius (46 px at 2×). */
export function windowVars(image: StaticImageData) {
  return {
    "--nw": image.width / 2,
    "--ratio": image.height / image.width,
    "--radius": 46 / image.width,
  } as CSSProperties;
}

/**
 * One of the app's windows with its notes numbered on it. Decorative: the chapter's text and
 * notes say the same, and its description is read with them.
 */
export function Window({
  chapter,
  sizes,
  glyphIndex,
  hot,
  onHot,
}: { chapter: Chapter; sizes: string; glyphIndex: number } & HotProps) {
  return (
    <>
      <Image
        src={chapter.image}
        alt=""
        sizes={sizes}
        draggable={false}
        className="in-shot block h-full w-full select-none"
      />
      <span className="in-balloons">
        {chapter.pins.map((pin, j) => {
          const key = `${chapter.id}:${j}`;
          return (
            <span
              key={pin.label}
              data-hot={hot === key ? "" : undefined}
              onPointerEnter={() => onHot(key)}
              onPointerLeave={() => onHot(null)}
              className="in-balloon"
              style={{ "--x": pin.x, "--y": pin.y, "--j": j } as CSSProperties}
            >
              {j + 1}
            </span>
          );
        })}
      </span>
      {/* Where the ƒ stands on this window: on its top edge, toward the right. */}
      <span data-glyph="in-top" data-index={glyphIndex} className="in-top" />
    </>
  );
}

/** A chapter's name, its keys, its sentence and its numbered notes. */
export function ChapterText({
  chapter,
  headingId,
  hot,
  onHot,
}: { chapter: Chapter; headingId: string } & HotProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3
          id={headingId}
          className="in-name font-display text-[clamp(28px,2.6vw,40px)] leading-[1.02] font-semibold tracking-[-0.035em]"
        >
          {chapter.name}
        </h3>
        {chapter.keys ? (
          <span aria-hidden="true" className="flex gap-1.5">
            {chapter.keys.map((key) => (
              <Keycap key={key.label} size={12} span={key.span}>
                {key.label}
              </Keycap>
            ))}
          </span>
        ) : null}
      </div>
      <p className="in-text mt-3 max-w-[42ch] text-[16px] leading-[1.6] sm:text-[17px]">
        {chapter.text}
      </p>
      <span className="sr-only">{chapter.alt}</span>
      <ol aria-label="On the window" className="in-notes mt-6 flex flex-col gap-2.5">
        {chapter.pins.map((pin, j) => {
          const key = `${chapter.id}:${j}`;
          return (
            <li
              key={pin.label}
              data-hot={hot === key ? "" : undefined}
              onPointerEnter={() => onHot(key)}
              onPointerLeave={() => onHot(null)}
              className="in-note flex items-center gap-3 text-[15px] leading-snug"
            >
              <span aria-hidden="true" className="in-note-mark">
                {j + 1}
              </span>
              {pin.label}
            </li>
          );
        })}
      </ol>
    </>
  );
}
