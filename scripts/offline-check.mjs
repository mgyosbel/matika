// Serves build/ under /matika (like GitHub Pages) and checks in headless Chromium that
// the service worker registers and the app, including a Lesson deep link, loads offline.
// Usage: BASE_PATH=/matika pnpm build && pnpm test:offline
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const BASE = "/matika";
const ROOT = new URL("../build", import.meta.url).pathname;
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

async function resolve(path) {
  for (const candidate of [path, `${path}.html`, join(path, "index.html")]) {
    const file = join(ROOT, candidate);
    if ((await stat(file).catch(() => null))?.isFile()) return file;
  }
}

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file =
    path.startsWith(BASE) && (await resolve(path.slice(BASE.length) || "/"));
  if (!file) return res.writeHead(404).end("not found");
  res.writeHead(200, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
  });
  res.end(await readFile(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

function check(ok, message) {
  if (!ok) throw new Error(`FAIL: ${message}`);
  console.log(`ok: ${message}`);
}

const manifest = JSON.parse(
  await readFile(join(ROOT, "manifest.webmanifest"), "utf8"),
);
for (const key of [
  "name",
  "short_name",
  "start_url",
  "scope",
  "display",
  "icons",
]) {
  check(manifest[key] !== undefined, `manifest has ${key}`);
}
for (const icon of manifest.icons) {
  check(await resolve(`/${icon.src}`), `manifest icon ${icon.src} exists`);
}
check(
  manifest.icons.some((i) => i.purpose === "maskable"),
  "manifest has a maskable icon",
);

const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${origin}${BASE}/`);
  const scope = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).scope,
  );
  check(
    scope === `${origin}${BASE}/`,
    `service worker active with scope ${scope}`,
  );
  check(
    (await page.locator("link[rel=manifest]").getAttribute("href")).includes(
      "manifest.webmanifest",
    ),
    "page links the manifest",
  );

  await context.setOffline(true);
  await page.reload();
  await page.locator("h1").first().waitFor();
  check(
    true,
    `home loads offline: "${await page.locator("h1").first().textContent()}"`,
  );

  const lesson = `${origin}${BASE}/tema/suma-y-resta/s7a/l1`;
  const deep = await context.newPage();
  await deep.goto(lesson);
  await deep.locator("main, h1, h2").first().waitFor();
  const text = (await deep.locator("body").innerText()).trim();
  check(
    text.length > 0,
    `Lesson deep link loads offline: "${text.split("\n")[0]}"`,
  );
} finally {
  await browser.close();
  server.close();
}
