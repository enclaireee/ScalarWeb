import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { GLYPH } from "./glyph";

export const OG_SIZE = { width: 1200, height: 630 };

/* Read once when the module loads, at build time, so rendering does no I/O of its own. */
const [regular, semibold] = await Promise.all([
  readFile(join(process.cwd(), "src/assets/fonts/Inter-Regular.otf")),
  readFile(join(process.cwd(), "src/assets/fonts/Inter-SemiBold.otf")),
]);

/*
 * The app icon (docs/brand/app-icon.svg) without its SVG filters, which the image renderer
 * doesn't support; the shadow is drawn around it instead. The crossbar is a rounded rectangle
 * because a zero-height stroke is dropped by the renderer.
 */
const { x, y, size: tile, radius } = GLYPH.tile;
const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${tile} ${tile}">
<defs>
<linearGradient id="bg" x1="160" y1="100" x2="864" y2="924" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#3E56BA"/><stop offset="0.52" stop-color="#273680"/><stop offset="1" stop-color="#171D52"/>
</linearGradient>
<radialGradient id="glow" cx="30%" cy="22%" r="65%">
<stop offset="0" stop-color="#7B96FF" stop-opacity="0.22"/><stop offset="1" stop-color="#7B96FF" stop-opacity="0"/>
</radialGradient>
</defs>
<rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${radius}" fill="url(#bg)"/>
<rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${radius}" fill="url(#glow)"/>
<path d="${GLYPH.stem}" fill="none" stroke="#FFFFFF" stroke-width="${GLYPH.strokeWidth}" stroke-linecap="round"/>
<rect x="403" y="443" width="224" height="58" rx="29" fill="#FFFFFF"/>
</svg>`;
const ICON_SRC = `data:image/svg+xml;base64,${Buffer.from(ICON_SVG).toString("base64")}`;
const ICON_SIZE = 240;

/**
 * The shared social card: the app icon on Scalar's lit canvas with engineering paper, a title
 * and one line beneath it. Rendered once at build time.
 */
export function renderOgImage({ title, subtitle }: { title: string; subtitle: string }) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        padding: "0 96px",
        backgroundColor: "#F9FAFC",
        backgroundImage: [
          "radial-gradient(ellipse 85% 85% at 32% -8%, rgba(123,150,255,0.22), rgba(123,150,255,0))",
          "linear-gradient(to right, rgba(61,77,140,0.08) 1px, transparent 1px)",
          "linear-gradient(to bottom, rgba(61,77,140,0.08) 1px, transparent 1px)",
        ].join(", "),
        backgroundSize: "100% 100%, 50px 50px, 50px 50px",
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          borderRadius: (ICON_SIZE * radius) / tile,
          boxShadow: "0 1px 2px rgba(0,0,0,0.12), 0 18px 36px rgba(23,29,82,0.28)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og */}
        <img src={ICON_SRC} width={ICON_SIZE} height={ICON_SIZE} alt="" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 64 }}>
        <div
          style={{
            fontSize: 96,
            fontWeight: 600,
            letterSpacing: "-0.035em",
            color: "#1D1F24",
            lineHeight: 1,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 36,
            color: "#5A5F6B",
            lineHeight: 1.3,
            maxWidth: 620,
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
