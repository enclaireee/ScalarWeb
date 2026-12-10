import { QUICK_BAR_EXAMPLES } from "@/lib/examples";
import { formatMegabytes } from "@/lib/format";
import { getLatestRelease } from "@/lib/github";
import { renderMath } from "@/lib/katex";
import { LATEST_RELEASE_URL, REQUIREMENTS } from "@/lib/site";
import { HeroStage, type StageExample } from "./HeroStage";

/**
 * Server half of the opening: release data from GitHub and the demo's math, typeset here so the
 * browser never runs KaTeX. The demo is the README's quadratic (Quick Bar example "Solve").
 */
export async function HeroSection() {
  const release = await getLatestRelease();
  const solve = QUICK_BAR_EXAMPLES.find((example) => example.id === "solve")!;
  const example: StageExample = {
    input: solve.input,
    interpretedHtml: solve.interpreted ? renderMath(solve.interpreted) : undefined,
    resultHtml: renderMath(`\\displaystyle ${solve.result}`),
    secondary: solve.secondary,
    pills: solve.pills,
  };
  const meta = release
    ? `Version ${release.version} · ${formatMegabytes(release.dmg.size)} · ${REQUIREMENTS}`
    : `Free and open source · ${REQUIREMENTS}`;

  return (
    <HeroStage
      downloadHref={release ? release.dmg.url : LATEST_RELEASE_URL}
      meta={meta}
      example={example}
    />
  );
}
