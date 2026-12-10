/** Facts and links used across the site. Every value traces to the Scalar repository. */

export const REPO = "enclaireee/Scalar";
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LATEST_RELEASE_URL = `${REPO_URL}/releases/latest`;
export const CHANGELOG_SOURCE_URL = `${REPO_URL}/blob/main/CHANGELOG.md`;
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;
export const BUILD_FROM_SOURCE_URL = `${REPO_URL}#for-developers`;

/** From the welcome tour (OnboardingSteps.swift, WelcomeStepView). */
export const TAGLINE = "Symbolic math and engineering, one keystroke away.";

/** From README.md. */
export const DESCRIPTION =
  "Instant, local symbolic math and engineering workbench for macOS. Free and open source.";

/** project.yml: deploymentTarget macOS 14.0. Releases ship arm64 only. */
export const REQUIREMENTS = "macOS 14+ · Apple Silicon";

/**
 * The public origin of the site, used for canonical URLs, the sitemap and Open Graph.
 * Set NEXT_PUBLIC_SITE_URL in production; Vercel's production URL is used otherwise.
 */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

/** Short, new-brand line, from the welcome tour's "Symbolic math and engineering, one keystroke away." */
export const SHORT_TAGLINE = "Math, one keystroke away.";

export const NAV_LINKS = [
  { href: "/#math", label: "Math" },
  { href: "/#workbench", label: "Workbench" },
  { href: "/changelog", label: "Changelog" },
] as const;
