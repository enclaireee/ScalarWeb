import { OG_SIZE, renderOgImage } from "@/lib/og";
import { REQUIREMENTS } from "@/lib/site";

export const alt = "Download Scalar for Mac";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    title: "Download Scalar",
    subtitle: `Free and open source. ${REQUIREMENTS}.`,
  });
}
