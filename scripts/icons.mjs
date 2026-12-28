// Renders the SVG icons in static/icons to PNG with headless Chromium (Playwright).
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";

const dir = new URL("../static/icons/", import.meta.url);
const outputs = [
  ["icon.svg", "icon-192.png", 192],
  ["icon.svg", "icon-512.png", 512],
  ["maskable.svg", "maskable-512.png", 512],
  ["maskable.svg", "apple-touch-icon.png", 180],
];

const browser = await chromium.launch();
for (const [src, out, size] of outputs) {
  const svg = await readFile(new URL(src, dir), "utf8");
  const page = await browser.newPage({
    viewport: { width: size, height: size },
  });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await page.screenshot({
    path: new URL(out, dir).pathname,
    omitBackground: true,
  });
  await page.close();
}
await browser.close();
