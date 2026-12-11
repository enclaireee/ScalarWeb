import { AnswerSection } from "@/components/answers/AnswerSection";
import { GlyphConductor } from "@/components/glyph/GlyphConductor";
import { HeroSection } from "@/components/hero/HeroSection";
import { InsideSection } from "@/components/inside/InsideSection";
import { Finale } from "@/components/sections/Finale";
import { Questions } from "@/components/sections/Questions";
import { Shortcuts } from "@/components/sections/Shortcuts";
import { Statement } from "@/components/sections/Statement";
import { WorkbenchSection } from "@/components/workbench/WorkbenchSection";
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
      <HeroSection />
      <AnswerSection />
      <WorkbenchSection />
      <InsideSection />
      <Statement />
      <Shortcuts />
      <Questions />
      <Finale />
      <GlyphConductor />
    </>
  );
}
