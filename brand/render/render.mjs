// Renders brand/scalar-icon-{light,dark}.png (1024) with headless Chromium. Needs Playwright.
// Usage: node brand/render/render.mjs
// PLATE=1 renders the plates alone instead, as brand/scalar-plate-{light,dark}.png.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const file = url.pathname.startsWith("/three/")
    ? join(root, "node_modules", url.pathname)
    : join(here, url.pathname);
  try {
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const size = Number(process.env.SIZE ?? 1024);
const plateOnly = process.env.PLATE === "1";
const page = await browser.newPage({ viewport: { width: size, height: size } });
page.on("pageerror", (e) => console.error(e.message));
for (const variant of (process.env.VARIANTS ?? "light,dark").split(",")) {
  const plateQuery = plateOnly ? "&plate=1" : "";
  await page.goto(
    `http://127.0.0.1:${port}/render.html?variant=${variant}&size=${size}${plateQuery}`,
  );
  await page.waitForFunction("window.DONE", null, { timeout: 180000 });
  const out = join(root, "brand", `scalar-${plateOnly ? "plate" : "icon"}-${variant}.png`);
  await page.locator("canvas").screenshot({ path: out, omitBackground: true });
  console.log("wrote", out);
}
await browser.close();
server.close();
