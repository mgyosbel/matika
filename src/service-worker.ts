/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/// <reference types="@sveltejs/kit" />
import { build, files, prerendered, version } from '$service-worker';

const sw = self as unknown as ServiceWorkerGlobalScope;

const APP_CACHE = `matika-${version}`;
const FONT_CACHE = 'matika-fonts';
const PRECACHE = [...build, ...files, ...prerendered];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

const stale = async () => (await caches.keys()).filter((k) => k !== APP_CACHE && k !== FONT_CACHE);

// Tabs opened before a deploy still lazy-load the previous build's hashed chunks,
// which the server no longer has, so carry them over into the new cache.
async function keepImmutable(from: string, to: Cache) {
	const old = await caches.open(from);
	for (const request of await old.keys()) {
		if (!new URL(request.url).pathname.includes('/immutable/')) continue;
		if (await to.match(request)) continue;
		const response = await old.match(request);
		if (response) await to.put(request, response);
	}
}

// Copy during install, not activate: once this worker activates it already serves the
// old tabs, and Chromium may hand it their fetches before activation finishes.
sw.addEventListener('install', (event) => {
	event.waitUntil(
		(async () => {
			const cache = await caches.open(APP_CACHE);
			await cache.addAll(PRECACHE);
			for (const key of await stale()) await keepImmutable(key, cache);
			await sw.skipWaiting();
		})()
	);
});

sw.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			await Promise.all((await stale()).map((k) => caches.delete(k)));
			await sw.clients.claim();
		})()
	);
});

async function fromAppCache(request: Request): Promise<Response> {
	const cache = await caches.open(APP_CACHE);
	const url = new URL(request.url);
	const hit = await cache.match(url.pathname);
	if (hit) return hit;
	try {
		return await fetch(request);
	} catch (error) {
		// Offline navigation to a page we did not prerender: the app is client-rendered,
		// so any prerendered page works as the shell.
		if (request.mode === 'navigate') {
			const shell = await cache.match(new URL(sw.registration.scope).pathname);
			if (shell) return shell;
		}
		throw error;
	}
}

async function fromFontCache(request: Request): Promise<Response> {
	const cache = await caches.open(FONT_CACHE);
	const hit = await cache.match(request);
	if (hit) return hit;
	const response = await fetch(request);
	if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
	return response;
}

sw.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET') return;
	const url = new URL(event.request.url);
	if (FONT_HOSTS.includes(url.hostname)) {
		event.respondWith(fromFontCache(event.request));
	} else if (url.origin === sw.location.origin) {
		event.respondWith(fromAppCache(event.request));
	}
});
