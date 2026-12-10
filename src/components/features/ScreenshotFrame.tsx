import Image, { type StaticImageData } from "next/image";

type ScreenshotFrameProps = {
  src: StaticImageData;
  alt: string;
  /** Rendered width hints for the responsive image. */
  sizes: string;
  /** Tilt back and settle flat on entry (desktop only). */
  tilt?: boolean;
  className?: string;
  /** Reveal stagger index. */
  index?: number;
};

/**
 * A real screenshot in a raised frame. On wide screens it enters tilted back in perspective and
 * settles flat while its shadow tightens; the transition is pure CSS, triggered once by the
 * page's reveal observer (globals.css, `.screenshot-frame`).
 */
export function ScreenshotFrame({
  src,
  alt,
  sizes,
  tilt = true,
  className = "",
  index = 0,
}: ScreenshotFrameProps) {
  return (
    <div
      data-reveal
      data-tilt={tilt ? "" : undefined}
      style={{ "--i": index }}
      className={`screenshot-frame rounded-[20px] p-1.5 ${className}`}
    >
      <Image src={src} alt={alt} sizes={sizes} className="block h-auto w-full rounded-[15px]" />
    </div>
  );
}
