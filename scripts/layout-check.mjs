// No-scroll check (AGENTS.md, Layout): serves the build under BASE_PATH and, in headless Chromium at
// the four Layout sizes, opens every Lesson Step of every built Unit (via Bookmarks, for a test
// Learner with every Unit unlocked) and walks every Reto problem. It fails if the question, its
// answer controls or the Comprobar/Continuar/Siguiente button end below the fold, or if anything
// overflows sideways, or if the stage can scroll or shows its down-arrow cue.
// Usage: pnpm build && pnpm test:layout (both with the same BASE_PATH, default /matika)
// UNITS=n1,s1 and SIZES=844x390 narrow the walk down.
// STATS=1 prints each screen's stage scale and smallest tap target.
// SHOTS=<dir> also saves a screenshot per Step and a contact sheet per size into <dir>.
import { createServer } from 'node:http';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const BASE = process.env.BASE_PATH ?? '/matika';
const BUILD = new URL('../build', import.meta.url).pathname;
const SHOTS = process.env.SHOTS;
const SIZES = [
	[390, 844],
	[844, 390],
	[1024, 700],
	[1280, 800]
].filter(([w, h]) => !process.env.SIZES || process.env.SIZES.split(',').includes(`${w}x${h}`));
const SEED = 1;
const isPhone = (size) => size === '390x844' || size === '844x390';
const TYPES = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.webmanifest': 'application/manifest+json'
};

async function resolve(path) {
	for (const candidate of [path, `${path}.html`, join(path, 'index.html')]) {
		const file = join(BUILD, candidate);
		if ((await stat(file).catch(() => null))?.isFile()) return file;
	}
}

const server = createServer(async (req, res) => {
	const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	const file = path.startsWith(BASE) && (await resolve(path.slice(BASE.length) || '/'));
	if (!file) return res.writeHead(404).end('not found');
	res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
	res.end(await readFile(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

// Units and their Lessons, from the prerendered pages: build/tema/<topic>/<unit>/<lesson>.html
const units = [];
for (const topic of await readdir(join(BUILD, 'tema'), { withFileTypes: true })) {
	if (!topic.isDirectory()) continue;
	for (const unit of await readdir(join(BUILD, 'tema', topic.name), { withFileTypes: true })) {
		if (!unit.isDirectory()) continue;
		const files = await readdir(join(BUILD, 'tema', topic.name, unit.name));
		const lessons = files
			.filter((f) => f.endsWith('.html') && f !== 'reto.html')
			.map((f) => f.slice(0, -5))
			.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
		if (process.env.UNITS && !process.env.UNITS.split(',').includes(unit.name)) continue;
		units.push({
			id: unit.name,
			path: `/tema/${topic.name}/${unit.name}`,
			lessons,
			reto: files.includes('reto.html')
		});
	}
}

/** Runs in the page: what of the question, controls and button ends outside the viewport. */
function measure({ kind, phone, tablet }) {
	const W = innerWidth;
	const H = innerHeight;
	/** Problems no exception waives. */
	const problems = [];
	/** Content past the stage's bottom edge, reachable only by scrolling inside the stage. */
	const stage = [];
	const sideways = document.documentElement.scrollWidth - W;
	if (sideways > 1) problems.push(`overflows sideways by ${sideways}px`);
	const visible = (el) => {
		const r = el.getBoundingClientRect();
		const s = getComputedStyle(el);
		return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
	};
	const label = (el) =>
		(el.getAttribute('aria-label') || el.textContent?.trim() || el.getAttribute('class') || el.tagName.toLowerCase())
			.replace(/\s+/g, ' ')
			.slice(0, 30);
	const els =
		kind === 'lesson'
			? document.querySelectorAll('.prompt, .fit, .fit *, .footer .btn.primary')
			: document.querySelectorAll('main > :not(.top-bar), main > :not(.top-bar) *');
	let worst = null;
	let worstStage = null;
	for (const el of els) {
		if (!visible(el)) continue;
		const r = el.getBoundingClientRect();
		const fit = el.parentElement.closest('.fit');
		// The stage never ends below the fold (checked through the elements outside it), so what
		// matters inside it is its own bottom edge.
		if (!fit && r.bottom - H > 1 && (!worst || r.bottom - H > worst.below)) worst = { below: r.bottom - H, el };
		if (fit) {
			const past = r.bottom - fit.getBoundingClientRect().bottom;
			if (past > 1 && (!worstStage || past > worstStage.below)) worstStage = { below: past, el };
		}
	}
	if (worst) problems.push(`"${label(worst.el)}" ends ${Math.round(worst.below)}px below the fold`);
	if (worstStage) stage.push(`"${label(worstStage.el)}" ends ${Math.round(worstStage.below)}px past the stage`);
	// Padding, a gap or a pseudo-element can make the stage scroll with no element past its edge.
	for (const fit of document.querySelectorAll('.fit')) {
		const scrolls = fit.scrollHeight - fit.clientHeight;
		if (scrolls > 1) stage.push(`the stage scrolls by ${scrolls}px`);
		if (fit.querySelector(':scope > .more')) stage.push('the stage shows its scroll cue');
	}
	const t = document.querySelector('.fit > .content')?.style.transform.match(/scale\((.*)\)/);
	const scale = t ? Number(t[1]) : 1;
	// The full Hundred chart's cells are the one exception to 44 px, on a phone only (AGENTS.md, Layout).
	let tap = Infinity;
	let small = null;
	for (const b of document.querySelectorAll('.fit button, .fit [role=button]')) {
		if (!visible(b) || (phone && b.matches('.chart .cell'))) continue;
		const r = b.getBoundingClientRect();
		const size = Math.min(r.width, r.height);
		if (size < tap) [tap, small] = [size, b];
	}
	if (tap < 43.5) problems.push(`tap target "${label(small)}" is ${Math.round(tap)}px`);
	if (tablet) {
		if (scale < 1) problems.push(`stage shrinks its content to ${scale}`);
		for (const k of document.querySelectorAll('.fit .pad .key')) {
			const r = k.getBoundingClientRect();
			if (Math.min(r.width, r.height) < 63.5) {
				problems.push(`Keypad key is ${Math.round(Math.min(r.width, r.height))}px, under 64`);
				break;
			}
		}
	}
	return {
		problems,
		stage,
		scale,
		tap: Math.round(tap),
		objects: document.querySelectorAll('.fit .counters .obj').length,
		cue: !!document.querySelector('.fit .more')
	};
}

async function newLearner(page) {
	await load(page, `${origin}${BASE}/`);
	await page.getByLabel('nombre').fill('Prueba');
	await page.getByRole('button', { name: '¡Listo!' }).click();
	await page.getByLabel('cambiar de jugador').waitFor();
	return page.evaluate(
		async (ids) => {
			const db = await new Promise((r, j) => {
				const o = indexedDB.open('matika');
				o.onsuccess = () => r(o.result);
				o.onerror = () => j(o.error);
			});
			const id = sessionStorage.getItem('matika.learner');
			const tx = db.transaction('learners', 'readwrite');
			const store = tx.objectStore('learners');
			const learner = await new Promise((r) => (store.get(id).onsuccess = (e) => r(e.target.result)));
			// No narration: speech would slow the walk down.
			store.put({ ...learner, unlocked: ids, narration: false, sounds: false });
			await new Promise((r) => (tx.oncomplete = r));
			db.close();
			return id;
		},
		units.map((u) => u.id)
	);
}

async function bookmark(page, learnerId, unitId, lessonId, step) {
	await page.evaluate(
		async (b) => {
			const db = await new Promise((r) => (indexedDB.open('matika').onsuccess = (e) => r(e.target.result)));
			const tx = db.transaction('bookmarks', 'readwrite');
			tx.objectStore('bookmarks').put({ ...b, savedAt: Date.now() }, `${b.learnerId}/${b.unitId}/${b.lessonId}`);
			await new Promise((r) => (tx.oncomplete = r));
			db.close();
		},
		{ learnerId, unitId, lessonId, step, seed: SEED }
	);
}

const progress = (page) =>
	page.locator('.progress span').evaluate((s) => parseFloat(s.style.width) / 100);

async function shot(page, size, name) {
	if (!SHOTS) return;
	const dir = join(SHOTS, size);
	await mkdir(dir, { recursive: true });
	await page.screenshot({ path: join(dir, `${name}.png`) });
}

async function settle(page) {
	await page.evaluate(() => document.fonts.ready);
	await page.waitForTimeout(300);
}

/** A busy machine can be slow to load a page: give it longer, and one retry, before crashing. */
async function load(page, url) {
	try {
		await page.goto(url, { timeout: 60000 });
	} catch {
		await page.goto(url, { timeout: 60000 });
	}
}

/** Walks one size; a crash names the size and the screen it was on. */
async function walkSize(browser, [w, h]) {
	const at = { here: 'creating the test Learner' };
	try {
		return await walk(browser, [w, h], at);
	} catch (e) {
		throw new Error(`${w}x${h} ${at.here}: ${e.message}`, { cause: e });
	}
}

async function walk(browser, [w, h], at) {
	const size = `${w}x${h}`;
	const context = await browser.newContext({ viewport: { width: w, height: h } });
	// A fixed clock, so every run draws the same Reto problems.
	await context.addInitScript(() => (Date.now = () => 1767225600000));
	const page = await context.newPage();
	const learnerId = await newLearner(page);
	const results = [];
	for (const unit of units) {
		for (const slug of unit.lessons) {
			const lessonId = `${unit.id}-${slug}`;
			let total = null;
			for (let step = 0; total === null || step < total; step++) {
				at.here = `${unit.id} ${slug} Step ${step + 1}`;
				await bookmark(page, learnerId, unit.id, lessonId, step);
				await load(page, `${origin}${BASE}${unit.path}/${slug}`);
				await page.locator('.prompt').waitFor();
				await settle(page);
				const p = await progress(page);
				if (step === 0) {
					// The width is step / steps; find the count from Step 1.
					await bookmark(page, learnerId, unit.id, lessonId, 1);
					await load(page, `${origin}${BASE}${unit.path}/${slug}`);
					await page.locator('.prompt').waitFor();
					const p1 = await progress(page);
					total = p1 > 0 ? Math.round(1 / p1) : 1;
					await bookmark(page, learnerId, unit.id, lessonId, 0);
					await load(page, `${origin}${BASE}${unit.path}/${slug}`);
					await page.locator('.prompt').waitFor();
					await settle(page);
				} else if (Math.abs(p - step / total) > 0.001) {
					throw new Error(`${unit.id} ${slug}: Bookmark to Step ${step} not resumed`);
				}
				const m = await page.evaluate(measure, { kind: 'lesson', phone: isPhone(size), tablet: !isPhone(size) });
				const name = `${unit.id}-${slug}-s${step + 1}`;
				await shot(page, size, name);
				results.push({ size, unit: unit.id, lesson: slug, where: `${slug} Step ${step + 1}`, name, ...m });
			}
		}
		if (unit.reto) {
			at.here = `${unit.id} Reto 1`;
			await load(page, `${origin}${BASE}${unit.path}/reto`);
			const next = page.getByRole('button', { name: 'Siguiente' });
			await next.waitFor();
			const count = page.locator('main .question > .count');
			for (let n = 1; await count.isVisible(); n++) {
				at.here = `${unit.id} Reto ${n}`;
				await settle(page);
				const m = await page.evaluate(measure, { kind: 'reto', phone: isPhone(size), tablet: !isPhone(size) });
				const name = `${unit.id}-reto-${n}`;
				await shot(page, size, name);
				results.push({ size, unit: unit.id, where: `Reto ${n}`, name, ...m });
				if (!(await answerReto(page, next))) {
					results.push({ size, unit: unit.id, where: `Reto ${n}`, problems: ['could not answer to walk on'] });
					break;
				}
				const before = await count.textContent();
				if (!(await next.click({ timeout: 10000 }).then(() => true, () => false))) {
					results.push({ size, unit: unit.id, where: `Reto ${n}`, problems: ['Siguiente covered'] });
					break;
				}
				await page.waitForFunction(
					(b) => document.querySelector('main .question > .count')?.textContent !== b,
					before
				);
			}
		}
	}
	await context.close();
	return results;
}

/** Gives some answer, so Siguiente enables and the walk reaches the next problem. */
async function answerReto(page, next) {
	const enabled = () => next.isEnabled({ timeout: 1000 }).catch(() => false);
	const one = page.getByRole('button', { name: '1', exact: true });
	if (await one.count()) await one.first().click();
	if (await enabled()) return true;
	const candidates = page.locator('main > :not(.top-bar) button:not(.speak), main > :not(.top-bar) [role=button]');
	const count = await candidates.count();
	for (let i = 0; i < count && !(await enabled()); i++) {
		const c = candidates.nth(i);
		if ((await c.textContent())?.includes('Siguiente') || !(await c.isEnabled().catch(() => false))) continue;
		await c.click({ timeout: 2000 }).catch(() => {});
		if ((await c.textContent())?.trim() === '?' && (await one.count())) await one.first().click({ timeout: 2000 }).catch(() => {});
	}
	return enabled();
}

async function contactSheets(browser) {
	for (const [w, h] of SIZES) {
		const size = `${w}x${h}`;
		const dir = join(SHOTS, size);
		const files = (await readdir(dir)).filter((f) => f.endsWith('.png') && !f.startsWith('sheet')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
		const failed = new Set(failures.filter((f) => f.size === size).map((f) => `${f.name}.png`));
		const tw = 240;
		const html = `<body style="margin:0;font:11px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px;width:${(tw + 6) * 8}px">${files
			.map(
				(f) =>
					`<figure style="margin:0;width:${tw}px"><img src="file://${join(dir, f)}" style="width:${tw}px;outline:3px solid ${failed.has(f) ? 'red' : '#ccc'}"><figcaption>${f}</figcaption></figure>`
			)
			.join('')}</body>`;
		const file = join(dir, 'sheet.html');
		await writeFile(file, html);
		const page = await browser.newPage();
		await page.goto(`file://${file}`);
		await page.screenshot({ path: join(SHOTS, `sheet-${size}.png`), fullPage: true });
		await page.close();
	}
}

const browser = await chromium.launch();
let failures = [];
try {
	const started = Date.now();
	const all = (await Promise.all(SIZES.map((s) => walkSize(browser, s)))).flat();
	for (const r of all) r.stage ??= [];
	// The one waiver: N1 L1's 30–50 objects to count by tapping, beside the Keypad, can't fit a phone at
	// 44 px. Only the stage may scroll (with its cue); everything else must still pass.
	const allowed = all.filter(
		(r) =>
			r.stage.length &&
			!r.problems.length &&
			r.unit === 'n1' &&
			r.lesson === 'l1' &&
			isPhone(r.size) &&
			r.objects >= 30 &&
			r.objects <= 50 &&
			r.cue
	);
	failures = all.filter((r) => (r.problems.length || r.stage.length) && !allowed.includes(r));
	console.log(`\n${all.length} screens checked in ${Math.round((Date.now() - started) / 1000)} s\n`);
	console.log('Unit   screens  failures  allowed');
	for (const unit of units) {
		const mine = all.filter((r) => r.unit === unit.id);
		const bad = mine.filter((r) => failures.includes(r)).length;
		const ok = mine.filter((r) => allowed.includes(r)).length;
		console.log(`${unit.id.padEnd(6)} ${String(mine.length).padStart(7)}  ${String(bad).padStart(8)}  ${String(ok).padStart(7)}`);
	}
	if (process.env.STATS) for (const r of all) console.log(`STAT ${r.size} ${r.unit} ${r.where} scale=${r.scale} tap=${r.tap}`);
	for (const a of allowed) console.log(`allowed ${a.size} ${a.unit} ${a.where}: ${a.stage.join('; ')} (${a.objects} objects to count; the stage scrolls)`);
	for (const f of failures) console.log(`FAIL ${f.size} ${f.unit} ${f.where}: ${[...f.problems, ...f.stage].join('; ')}`);
	if (SHOTS) await contactSheets(browser);
	const taps = all.filter((r) => Number.isFinite(r.tap));
	const smallest = taps.reduce((m, r) => (r.tap < m.tap ? r : m), taps[0]);
	if (smallest) console.log(`smallest tap target: ${smallest.tap} px (${smallest.size} ${smallest.unit} ${smallest.where})`);
	console.log(failures.length ? `\n${failures.length} failures` : '\nok: every Step fits without scrolling');
} finally {
	await browser.close();
	server.close();
}
process.exitCode = failures.length ? 1 : 0;
