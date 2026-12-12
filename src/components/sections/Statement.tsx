import { formatMegabytes } from "@/lib/format";
import { getLatestRelease } from "@/lib/github";
import { LICENSE_URL, REPO_URL } from "@/lib/site";
import { StatementRows, type Fact } from "./StatementRows";

/**
 * Why Scalar, as a spec sheet: README "Why Scalar?" and LICENSE, one fact per row. The download
 * size is the latest release's own, from GitHub; without it the row keeps the README's bound.
 */
export async function Statement() {
  const release = await getLatestRelease();
  const facts: Fact[] = [
    {
      text: "Offline.",
      note: "Every calculation runs on your Mac. Nothing you type leaves it.",
      specs: [{ label: "No account" }, { label: "No cloud" }],
    },
    {
      text: "Native.",
      note: "Built with Apple’s own frameworks on a C++ engine. No browser in disguise.",
      specs: [{ label: "AppKit" }, { label: "SwiftUI" }, { label: "C++17" }],
    },
    {
      text: "Under 15 MB.",
      note: "A small download that updates itself in one click.",
      specs: [
        { label: release ? `${formatMegabytes(release.dmg.size)} download` : "Apple Silicon" },
        { label: "SHA-256 verified updates" },
      ],
    },
    {
      text: "Free and open source.",
      note: "Read the code, build it yourself, or send a fix.",
      specs: [
        { label: "MIT License", href: LICENSE_URL },
        { label: "Source on GitHub", href: REPO_URL },
      ],
    },
  ];
  return <StatementRows facts={facts} />;
}
