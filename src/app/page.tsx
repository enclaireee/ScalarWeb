import { AnswerSection } from "@/components/answers/AnswerSection";
import { HeroSection } from "@/components/hero/HeroSection";
import { Features } from "@/components/sections/Features";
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
      <Features />
      <Statement />
      <Shortcuts />
      <Questions />
      <Finale />
    </>
  );
}
