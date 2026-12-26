import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from './+server';

// adapter-cloudflare 8 no longer passes platform.env per request; bindings
// are read from cloudflare:workers, so the stand-in KV is installed there.
const bindings = vi.hoisted(() => ({ env: {} as { BLOG_ANALYTICS?: unknown; ASSETS?: unknown } }));
vi.mock('cloudflare:workers', () => ({
	get env() {
		return bindings.env;
	}
}));
afterEach(() => {
	bindings.env = {};
});

// A stand-in for the BLOG_ANALYTICS KV namespace.
function fakeKV(initial: Record<string, string> = {}) {
	const store = new Map(Object.entries(initial));
	return {
		store,
		get: async (key: string) => store.get(key) ?? null,
		put: async (key: string, value: string) => {
			store.set(key, value);
		}
	};
}

// A stand-in for the published files. Pages answers a path that has no file
// with the not-found page and status 404.
const PUBLISHED: Record<string, string> = {
	'/': 'text/html; charset=utf-8',
	'/some-post': 'text/html; charset=utf-8',
	'/tags/ai%20governance': 'text/html; charset=utf-8',
	'/404': 'text/html; charset=utf-8',
	'/some-post.md': 'text/markdown',
	'/rss.xml': 'application/xml'
};
const assets = {
	fetch: async (input: URL) => {
		const type = PUBLISHED[input.pathname.replace(/^\/+/, '/')];
		return new Response('', { status: type ? 200 : 404, headers: { 'content-type': type ?? 'text/html' } });
	}
};

async function post(host: string, kv: ReturnType<typeof fakeKV>, path = '/some-post') {
	const url = new URL(`https://${host}/api/stats`);
	const request = new Request(url, { method: 'POST', body: JSON.stringify({ path }) });
	bindings.env = { BLOG_ANALYTICS: kv, ASSETS: assets };
	const response = await POST({ request, url } as never);
	return (await response.json()) as { count?: number; error?: string };
}

describe('/api/stats', () => {
	it('counts a visit on the canonical host', async () => {
		const kv = fakeKV({ 'visits:/some-post': '41' });
		expect(await post('blog.nuphirho.dev', kv)).toEqual({ count: 42 });
		expect(kv.store.get('visits:/some-post')).toBe('42');
	});

	// The Pages alias and every preview deployment serve the same app. They
	// must not move the production count, which is what anyone could do by
	// posting to nuphirho-blog.pages.dev.
	it('reports without counting on any other host', async () => {
		const kv = fakeKV({ 'visits:/some-post': '41' });
		for (const host of ['nuphirho-blog.pages.dev', 'abc123.nuphirho-blog.pages.dev', 'localhost:5173']) {
			expect(await post(host, kv)).toEqual({ count: 41 });
		}
		expect(kv.store.get('visits:/some-post')).toBe('41');
	});

	it('still rejects an invalid path before touching the store', async () => {
		const kv = fakeKV();
		expect(await post('blog.nuphirho.dev', kv, '../etc')).toEqual({ error: 'invalid path' });
		expect(kv.store.size).toBe(0);
	});

	it('counts a page whose address holds an encoded character', async () => {
		const kv = fakeKV();
		expect(await post('blog.nuphirho.dev', kv, '/tags/ai%20governance')).toEqual({ count: 1 });
	});

	// Every new address would be one more write, and the daily writes are
	// shared by the whole account.
	it.each([
		['a page that does not exist', '/made-up'],
		['the not-found page', '/404'],
		['a feed', '/rss.xml'],
		['the Markdown copy of a post', '/some-post.md'],
		['a doubled slash', '//some-post'],
		['another host', '//example.com'],
		['a path that climbs', '/x/../some-post'],
		['an encoded path that climbs', '/x/%2e%2e/some-post'],
		['a needlessly encoded letter', '/%73ome-post'],
		['a broken encoding', '/%zz']
	])('writes nothing for %s', async (_name, path) => {
		const kv = fakeKV();
		expect(await post('blog.nuphirho.dev', kv, path)).toEqual({ error: 'unknown page' });
		expect(kv.store.size).toBe(0);
	});
});
