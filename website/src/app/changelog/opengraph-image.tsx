import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Scalar changelog";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: "Changelog", subtitle: "Every notable change to Scalar." });
}
