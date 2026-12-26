import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// The Worker runs only for the visit counter. Pages serves everything else as
// files, which cost no Worker requests. By default the adapter lists each file
// to leave out, and Pages allows 100 rules, so most posts ran the Worker.
const routes = { include: ['/api/stats'], exclude: [] };

export default defineConfig({
	// 404.html answers at any depth, so its files need addresses from the root.
	plugins: [sveltekit({ adapter: adapter({ routes }), paths: { relative: false } })]
});
