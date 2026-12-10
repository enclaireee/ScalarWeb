import { AmbientLight } from "@/components/brand/AmbientLight";
import { PaperGrid } from "@/components/brand/PaperGrid";
import { Examples } from "@/components/examples/Examples";
import { Features } from "@/components/features/Features";
import { HotKeySection } from "@/components/hotkey/HotKeySection";
import { QuickBarSection } from "@/components/quickbar/QuickBarSection";
import { DownloadBand } from "@/components/sections/DownloadBand";
import { Facts } from "@/components/sections/Facts";
import { Hero } from "@/components/sections/Hero";
import { Shortcuts } from "@/components/sections/Shortcuts";
import { getLatestRelease } from "@/lib/github";
import { jsonLdString, softwareApplication } from "@/lib/jsonld";
import { siteUrl } from "@/lib/site";

export default async function HomePage() {
  const release = await getLatestRelease();
  const jsonLd = softwareApplication(release, siteUrl().href);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      {/* Lit engineering paper under the hero and the Quick Bar, starting beneath the nav. */}
      <div className="relative isolate">
        <div aria-hidden="true" className="absolute inset-x-0 -top-14 bottom-0 -z-10">
          <AmbientLight />
          <PaperGrid className="[mask-image:linear-gradient(to_bottom,#000,rgba(0,0,0,0.45)_55%,transparent_90%)]" />
        </div>
        <Hero />
        <QuickBarSection />
      </div>
      <HotKeySection />
      <Features />
      <Examples />
      <Facts />
      <Shortcuts />
      <DownloadBand />
    </>
  );
}
