import type { LatestRelease } from "./github";
import { DESCRIPTION, LATEST_RELEASE_URL, LICENSE_URL, REPO_URL } from "./site";

/** schema.org SoftwareApplication for Scalar, with release details when they are known. */
export function softwareApplication(release: LatestRelease | null, pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Scalar",
    description: DESCRIPTION,
    url: pageUrl,
    operatingSystem: "macOS 14+",
    applicationCategory: "EducationalApplication",
    applicationSubCategory: "Mathematics and engineering",
    processorRequirements: "Apple Silicon (arm64)",
    license: LICENSE_URL,
    isAccessibleForFree: true,
    codeRepository: REPO_URL,
    downloadUrl: release ? release.dmg.url : LATEST_RELEASE_URL,
    ...(release
      ? {
          softwareVersion: release.version,
          fileSize: `${Math.round(release.dmg.size / 1000)}KB`,
          ...(release.publishedAt ? { datePublished: release.publishedAt } : {}),
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "USD",
    },
  };
}

/** Serialises JSON-LD for a <script> tag, escaping "<" so it can't close the tag early. */
export function jsonLdString(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
