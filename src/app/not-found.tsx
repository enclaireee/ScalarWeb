import type { Metadata } from "next";
import { AppIcon } from "@/components/brand/AppIcon";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="flex min-h-[86svh] items-center justify-center px-5 pt-28 pb-20 text-center">
      <div className="flex flex-col items-center">
        <div className="float">
          <AppIcon size={144} priority />
        </div>
        <h1 className="mt-10 text-[clamp(36px,5vw,56px)] leading-none font-semibold tracking-[-0.035em] text-ink">
          Nothing here.
        </h1>
        <p className="mt-4 max-w-[40ch] text-[17px] text-ink-2">
          The link may be old, or the address mistyped.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" size="large">
            Home
          </ButtonLink>
          <ButtonLink href="/download" variant="glass" size="large">
            Download Scalar
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
