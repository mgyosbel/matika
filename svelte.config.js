import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({ fallback: '404.html' }),
		// Overridden only by `pnpm test:offline` to give a second build different chunk URLs.
		appDir: process.env.APP_DIR ?? '_app',
		paths: {
			base: process.env.BASE_PATH ?? ''
		}
	}
};
