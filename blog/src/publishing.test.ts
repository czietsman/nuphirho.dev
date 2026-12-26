import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { prerender as everyPage } from './routes/+layout.js';
import { prerender as visitCounter } from './routes/api/stats/+server.js';

vi.mock('cloudflare:workers', () => ({ env: {} }));

const config = readFileSync('vite.config.js', 'utf8');

describe('what runs the Worker', () => {
	it('is the visit counter alone', () => {
		expect(config).toContain("const routes = { include: ['/api/stats'], exclude: [] };");
		expect(config).toContain('adapter({ routes })');
		expect(visitCounter).toBe(false);
	});

	// A page left out of the build would answer 404, because no Worker makes it.
	it('is never a page', () => {
		expect(everyPage).toBe(true);
	});
});

describe('the not-found page', () => {
	const page = readFileSync('src/routes/404/+page.svelte', 'utf8');

	it('stays out of search results and leads back to the posts', () => {
		expect(page).toContain('content="noindex"');
		expect(page).toContain('href="/"');
	});

	// Pages serves this one file at any depth, such as /tags/missing.
	it('finds its styles and scripts from any address', () => {
		expect(config).toContain('paths: { relative: false }');
	});
});
