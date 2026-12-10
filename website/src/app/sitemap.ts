import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  return [
    { url: new URL("/", origin).href, changeFrequency: "weekly", priority: 1 },
    { url: new URL("/download", origin).href, changeFrequency: "weekly", priority: 0.9 },
    { url: new URL("/changelog", origin).href, changeFrequency: "weekly", priority: 0.6 },
  ];
}
