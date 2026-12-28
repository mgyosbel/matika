// Serves the build under BASE_PATH (like GitHub Pages) and checks in headless Chromium that
// the service worker registers, the app and a Lesson deep link load offline, and a tab
// opened before a deploy can still lazy-load a Lesson afterwards.
// Usage: pnpm build && pnpm test:offline (both with the same BASE_PATH, default /matika)
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const BASE = process.env.BASE_PATH ?? '/matika';
const BUILD = new URL('../build', import.meta.url).pathname;
// S6 is open for a new Learner; S7a is locked behind it.
const LESSON = '/tema/suma-y-resta/s6/l1';
const TYPES = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.webmanifest': 'application/manifest+json'
};

function check(ok, message) {
	if (!ok) throw new Error(`FAIL: ${message}`);
	console.log(`ok: ${message}`);
}

// Build A is the current build/; build B is a rebuild whose chunks live at other URLs.
const tmp = await mkdtemp(join(tmpdir(), 'matika-offline-'));
const buildA = join(tmp, 'a');
const buildB = join(tmp, 'b');
await cp(BUILD, buildA, { recursive: true });
execSync('pnpm build', {
	stdio: 'ignore',
	env: { ...process.env, BASE_PATH: BASE, APP_DIR: '_app_b' }
});
await cp(BUILD, buildB, { recursive: true });
await rm(BUILD, { recursive: true });
await cp(buildA, BUILD, { recursive: true });

let root = buildA;

async function resolve(path) {
	for (const candidate of [path, `${path}.html`, join(path, 'index.html')]) {
		const file = join(root, candidate);
		if ((await stat(file).catch(() => null))?.isFile()) return file;
	}
}

const server = createServer(async (req, res) => {
	const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	const file = path.startsWith(BASE) && (await resolve(path.slice(BASE.length) || '/'));
	if (!file) return res.writeHead(404).end('not found');
	res.writeHead(200, {
		'content-type': TYPES[extname(file)] ?? 'application/octet-stream'
	});
	res.end(await readFile(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

const manifest = JSON.parse(await readFile(join(root, 'manifest.webmanifest'), 'utf8'));
for (const key of ['name', 'short_name', 'start_url', 'scope', 'display', 'icons']) {
	check(manifest[key] !== undefined, `manifest has ${key}`);
}
for (const icon of manifest.icons) {
	check(await resolve(`/${icon.src}`), `manifest icon ${icon.src} exists`);
}
check(
	manifest.icons.some((i) => i.purpose === 'maskable'),
	'manifest has a maskable icon'
);

async function createLearner(page) {
	await page.getByLabel('nombre').fill('Ana');
	await page.getByRole('button', { name: '¡Listo!' }).click();
	await page.getByLabel('cambiar de jugador').waitFor();
}

async function expectLesson(page) {
	await page.getByRole('link', { name: /Lecciones/ }).waitFor();
	check(page.url().endsWith(LESSON), `Lesson URL kept: ${page.url()}`);
	const prompt = page.locator('.prompt');
	await prompt.waitFor();
	check(
		(await prompt.innerText()).includes('Tenemos 42 '),
		'"Lecciones" back button and first Step shown'
	);
}

const browser = await chromium.launch();
try {
	const context = await browser.newContext();
	const page = await context.newPage();
	await page.goto(`${origin}${BASE}/`);
	const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
	check(scope === `${origin}${BASE}/`, `service worker active with scope ${scope}`);
	check(
		(await page.locator('link[rel=manifest]').getAttribute('href')).includes(
			'manifest.webmanifest'
		),
		'page links the manifest'
	);
	await createLearner(page);

	await context.setOffline(true);
	await page.reload();
	await page.getByLabel('cambiar de jugador').waitFor();
	check(await page.getByRole('heading', { name: 'Matika' }).isVisible(), 'home loads offline');

	await page.goto(`${origin}${BASE}${LESSON}`);
	await expectLesson(page);
	await context.close();

	// Update: a tab on build A stays open while build B is deployed and its worker takes over.
	const updated = await browser.newContext();
	const old = await updated.newPage();
	await old.goto(`${origin}${BASE}/`);
	await old.evaluate(() => navigator.serviceWorker.ready);
	await old.reload();
	await createLearner(old);
	root = buildB;
	await old.evaluate(async () => {
		const registration = await navigator.serviceWorker.ready;
		const before = navigator.serviceWorker.controller;
		const changed = new Promise((r) =>
			navigator.serviceWorker.addEventListener('controllerchange', r)
		);
		await registration.update();
		if (navigator.serviceWorker.controller === before) await changed;
		window.__oldTab = true;
	});
	await old.evaluate((href) => {
		const a = document.createElement('a');
		a.href = href;
		document.body.append(a);
		a.click();
	}, `${BASE}${LESSON}`);
	await expectLesson(old);
	check(
		await old.evaluate(() => window.__oldTab === true),
		'old tab lazy-loaded the Lesson after a deploy without reloading'
	);
} finally {
	await browser.close();
	server.close();
	await rm(tmp, { recursive: true });
}
