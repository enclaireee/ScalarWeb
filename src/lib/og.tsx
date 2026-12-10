import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/* Read once when the module loads, at build time, so rendering does no I/O of its own. */
const [display, sans, icon] = await Promise.all([
  readFile(join(process.cwd(), "src/assets/fonts/FunnelDisplay-SemiBold.ttf")),
  readFile(join(process.cwd(), "src/assets/fonts/FunnelSans-Regular.ttf")),
  // The rendered glass icon (brand/render), on graphite: the card is always the night version.
  readFile(join(process.cwd(), "src/assets/brand/scalar-icon-dark.png")),
]);
const ICON_SRC = `data:image/png;base64,${icon.toString("base64")}`;
const ICON_SIZE = 380;

/**
 * The shared social card: the molten glass icon on graphite with its own light behind it, a
 * title in Funnel Display and one line beneath it. Rendered once at build time.
 */
export function renderOgImage({ title, subtitle }: { title: string; subtitle: string }) {
  // Long titles step down so they fit beside the icon (about 0.52em a letter in Funnel Display).
  const titleSize = Math.min(128, Math.floor(620 / (title.length * 0.52)));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        padding: "0 88px 0 64px",
        backgroundColor: "#0B0C0E",
        backgroundImage: [
          "radial-gradient(circle at 25% 52%, rgba(255,106,16,0.34), rgba(255,106,16,0) 42%)",
          "radial-gradient(circle at 25% 52%, rgba(232,38,26,0.16), rgba(232,38,26,0) 70%)",
        ].join(", "),
        fontFamily: "Funnel Sans",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og */}
      <img src={ICON_SRC} width={ICON_SIZE} height={ICON_SIZE} alt="" />
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 40 }}>
        <div
          style={{
            fontFamily: "Funnel Display",
            fontSize: titleSize,
            fontWeight: 600,
            letterSpacing: "-0.045em",
            color: "#F2F3F5",
            lineHeight: 1,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 40,
            color: "#A6AAB3",
            lineHeight: 1.25,
            maxWidth: 600,
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Funnel Display", data: display, weight: 600, style: "normal" },
        { name: "Funnel Sans", data: sans, weight: 400, style: "normal" },
      ],
    },
  );
}
