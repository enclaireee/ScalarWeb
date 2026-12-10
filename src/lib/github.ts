import "server-only";
import { cacheLife } from "next/cache";
import { REPO } from "./site";

/**
 * Release and repository data from the GitHub REST API, fetched on the server only.
 *
 * Both lookups are cached for an hour (`cacheLife('hours')`: revalidate every 3600 s), the
 * Cache Components equivalent of `fetch(url, { next: { revalidate: 3600 } })`. A failed lookup
 * is cached for a minute instead, so the site recovers quickly once the API answers again.
 *
 * Optional environment variables:
 * - GITHUB_TOKEN raises the API rate limit. It is only read here and never reaches the client.
 * - GITHUB_API_URL points at another API host (GitHub Enterprise, a proxy, or a local mock).
 */

export type DownloadAsset = {
  name: string;
  url: string;
  /** Size in bytes. */
  size: number;
  /** Lowercase hex SHA-256 from the matching `.sha256` asset, when it could be read. */
  sha256: string | null;
};

export type LatestRelease = {
  version: string;
  tag: string;
  htmlUrl: string;
  /** ISO 8601 timestamp. */
  publishedAt: string;
  dmg: DownloadAsset;
  zip: DownloadAsset | null;
};

type GitHubAsset = {
  name: string;
  size: number;
  browser_download_url: string;
};

type GitHubRelease = {
  tag_name: string;
  html_url: string;
  published_at: string | null;
  draft: boolean;
  assets: GitHubAsset[];
};

const DMG_PATTERN = /^Scalar-(.+)-arm64\.dmg$/;
const ZIP_PATTERN = /^Scalar-(.+)-arm64\.zip$/;
const SHA256_PATTERN = /[a-f0-9]{64}/i;
const TIMEOUT_MS = 8000;

function apiBase(): string {
  return (process.env.GITHUB_API_URL ?? "https://api.github.com").replace(/\/+$/, "");
}

function apiHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "scalar-website",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiBase()}${path}`, {
      headers: apiHeaders(),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

/** Reads the first 64 hex characters of a `.sha256` sidecar asset. */
async function readChecksum(asset: GitHubAsset | undefined): Promise<string | null> {
  if (!asset) return null;
  try {
    const response = await fetch(asset.browser_download_url, {
      headers: { "User-Agent": "scalar-website" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const match = (await response.text()).match(SHA256_PATTERN);
    return match ? match[0].toLowerCase() : null;
  } catch {
    return null;
  }
}

async function toDownload(
  asset: GitHubAsset | undefined,
  assets: GitHubAsset[],
): Promise<DownloadAsset | null> {
  if (!asset) return null;
  const sidecar = assets.find((candidate) => candidate.name === `${asset.name}.sha256`);
  return {
    name: asset.name,
    url: asset.browser_download_url,
    size: asset.size,
    sha256: await readChecksum(sidecar),
  };
}

/** Turns a GitHub release into download data, or `null` if it has no arm64 disk image. */
async function parseRelease(release: GitHubRelease): Promise<LatestRelease | null> {
  if (release.draft || !Array.isArray(release.assets)) return null;
  const dmgAsset = release.assets.find((asset) => DMG_PATTERN.test(asset.name));
  const zipAsset = release.assets.find((asset) => ZIP_PATTERN.test(asset.name));
  const version = dmgAsset?.name.match(DMG_PATTERN)?.[1];
  if (!dmgAsset || !version) return null;

  const [dmg, zip] = await Promise.all([
    toDownload(dmgAsset, release.assets),
    toDownload(zipAsset, release.assets),
  ]);
  if (!dmg) return null;

  return {
    version,
    tag: release.tag_name,
    htmlUrl: release.html_url,
    publishedAt: release.published_at ?? "",
    dmg,
    zip,
  };
}

/** The latest published release, or `null` when GitHub can't be reached or has no DMG. */
export async function getLatestRelease(): Promise<LatestRelease | null> {
  "use cache";
  const release = await getJson<GitHubRelease>(`/repos/${REPO}/releases/latest`);
  const parsed = release ? await parseRelease(release) : null;
  if (parsed) {
    cacheLife("hours");
  } else {
    cacheLife("minutes");
  }
  return parsed;
}

/** The repository's star count, or `null` when GitHub can't be reached. */
export async function getStarCount(): Promise<number | null> {
  "use cache";
  const repo = await getJson<{ stargazers_count?: unknown }>(`/repos/${REPO}`);
  const stars = typeof repo?.stargazers_count === "number" ? repo.stargazers_count : null;
  if (stars === null) {
    cacheLife("minutes");
  } else {
    cacheLife("hours");
  }
  return stars;
}
