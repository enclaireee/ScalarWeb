import { AmbientLight } from "@/components/brand/AmbientLight";
import { PaperGrid } from "@/components/brand/PaperGrid";
import { DownloadCard } from "@/components/download/DownloadCard";

/** The closing call to action: the same download card as /download. */
export function DownloadBand() {
  return (
    <section
      id="download"
      aria-labelledby="download-band-title"
      className="relative isolate scroll-mt-16 overflow-hidden border-t-[0.5px] border-hairline px-5 py-24 sm:px-8 sm:py-32"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <AmbientLight />
        <PaperGrid className="[mask-image:radial-gradient(ellipse_60%_70%_at_50%_40%,#000,transparent)]" />
      </div>

      <div className="mx-auto max-w-[560px]">
        <h2
          id="download-band-title"
          data-reveal
          className="text-center text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[40px]"
        >
          Get Scalar
        </h2>
        <p data-reveal style={{ "--i": 1 }} className="mt-3 text-center text-[17px] text-ink-2">
          Free, open source, and one shortcut away.
        </p>
        <div data-reveal style={{ "--i": 2 }} className="mt-10">
          <DownloadCard headingLevel="h3" />
        </div>
      </div>
    </section>
  );
}
