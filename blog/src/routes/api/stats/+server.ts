import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from 'cloudflare:workers';

// Only the canonical host counts. The Pages alias and every preview deployment
// serve this same endpoint, and a visit there must not move the production
// count; they get the current count back without adding to it.
const COUNTING_HOST = 'blog.nuphirho.dev';

// The one route that is not a file made at build time.
export const prerender = false;

// One page has one address. Without this a caller could spell the same page in
// endless ways, and each spelling would be a new key.
function isPlainPath(path: string, origin: string): boolean {
	if (path.includes('//')) return false;
	try {
		return new URL(origin + path).pathname === path && encodeURI(decodeURI(path)) === path;
	} catch {
		return false;
	}
}

// A page counts when it is published as HTML. Writes are limited per day for
// the whole Cloudflare account, so an invented address must not cost one.
async function isPage(path: string, origin: string, assets: Fetcher): Promise<boolean> {
	if (path === '/404' || !isPlainPath(path, origin)) return false;
	const page = await assets.fetch(new URL(path, origin));
	return page.status === 200 && (page.headers.get('content-type') ?? '').startsWith('text/html');
}

// Counts are approximate by design. KV has no atomic increment, so two visits
// landing at the same moment can record one. At this blog's traffic that is
// rare and harmless, and not worth a separate datastore.
export const POST: RequestHandler = async ({ request, url }) => {
	let path: unknown;
	try {
		({ path } = await request.json());
	} catch {
		return json({ error: 'invalid JSON' }, { status: 400 });
	}

	if (!path || typeof path !== 'string' || path.length > 500 || !/^\/[\w\-.~%/]*$/.test(path)) {
		return json({ error: 'invalid path' }, { status: 400 });
	}

	// adapter-cloudflare 8 no longer passes platform.env; bindings come from
	// cloudflare:workers.
	const { BLOG_ANALYTICS: kv, ASSETS: assets } = env as { BLOG_ANALYTICS?: KVNamespace; ASSETS: Fetcher };
	if (!kv) {
		return json({ count: 0 });
	}
	if (!(await isPage(path, url.origin, assets))) {
		return json({ error: 'unknown page' }, { status: 404 });
	}

	const key = `visits:${path}`;
	const current = parseInt((await kv.get(key)) ?? '0', 10);
	if (url.host !== COUNTING_HOST) {
		return json({ count: current });
	}
	await kv.put(key, String(current + 1));
	return json({ count: current + 1 });
};
