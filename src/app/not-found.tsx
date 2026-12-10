import type { Metadata } from "next";
import { AmbientLight } from "@/components/brand/AmbientLight";
import { PaperGrid } from "@/components/brand/PaperGrid";
import { ScalarMark } from "@/components/brand/ScalarMark";
import { GlossLink } from "@/components/ui/GlossButton";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[70vh] items-center justify-center px-5 py-24 text-center">
      <div aria-hidden="true" className="absolute inset-x-0 -top-14 bottom-0 -z-10">
        <AmbientLight />
        <PaperGrid className="[mask-image:radial-gradient(ellipse_50%_60%_at_50%_45%,#000,transparent)]" />
      </div>
      <div className="flex flex-col items-center">
        <ScalarMark size={88} weight={0.9} className="text-accent" />
        <h1 className="mt-8 text-[32px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[40px]">
          This page doesn’t exist
        </h1>
        <p className="mt-3 max-w-[40ch] text-[16.5px] text-ink-2">
          The link may be old, or the address mistyped. Scalar itself is one click away.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <GlossLink href="/" size="large">
            Go to the home page
          </GlossLink>
          <GlossLink href="/download" variant="quiet" size="large">
            Download Scalar
          </GlossLink>
        </div>
      </div>
    </section>
  );
}
