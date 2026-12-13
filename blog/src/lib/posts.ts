import matter from 'gray-matter';
import { marked, type Token, type Tokens } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';
import { parseCoverVideo } from './video.js';

// Plain text is read from the inline tokens rather than stripped out of rendered HTML.
function inlineText(tokens: Token[]): string {
	return tokens
		.map((t) => {
			if (t.type === 'html') return '';
			if ('tokens' in t && t.tokens) return inlineText(t.tokens);
			return 'text' in t ? t.text : '';
		})
		.join('');
}

function slugifyHeading(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');
}

marked.use(markedHighlight({
	langPrefix: 'hljs language-',
	highlight(code, lang) {
		const language = hljs.getLanguage(lang) ? lang : 'plaintext';
		return hljs.highlight(code, { language }).value;
	}
}));

marked.use({
	renderer: {
		heading({ tokens, depth }) {
			const id = slugifyHeading(inlineText(tokens));
			return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
		}
	}
});

export interface TocEntry {
	id: string;
	text: string;
}

export interface PostMeta {
	title: string;
	slug: string;
	subtitle?: string;
	tags: string[];
	series?: string;
	publishDate: string; // ISO date string
	coverImage?: string;
	coverVideo?: string; // YouTube video ID, validated
	brief?: string;
	readingTimeMinutes: number;
	linkedinUrl?: string;
}

export interface Post extends PostMeta {
	html: string;
	toc: TocEntry[];
	prevInSeries?: { slug: string; title: string };
	nextInSeries?: { slug: string; title: string };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isPostVisible(data: Record<string, any>, today: string): boolean {
	if (data.draft === true || !data.publish_date) return false;
	const publishDate = data.publish_date instanceof Date
		? data.publish_date.toISOString().slice(0, 10)
		: String(data.publish_date).slice(0, 10);
	return publishDate <= today;
}

// node:fs/promises and node:path are imported lazily inside functions so they
// are never present in the Cloudflare Worker bundle at module load time.
// These functions only run during SSR prerender at build time.

const EMBED_RE = /^%\[(.+?)\]$/gm;

function convertEmbeds(md: string): string {
	return md.replace(EMBED_RE, (_match, url) =>
		`<figure class="embed"><a href="${url}" rel="noopener noreferrer" target="_blank">${url}</a></figure>`
	);
}

function readingTimeMinutes(content: string): number {
	const words = content.trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 200));
}

function buildToc(content: string): TocEntry[] {
	const tokens = marked.lexer(content);
	return tokens
		.filter((t): t is Tokens.Heading => t.type === 'heading' && t.depth === 2)
		.map((t) => {
			const text = inlineText(t.tokens);
			return { id: slugifyHeading(text), text };
		});
}

function stripManualSeriesNav(html: string): string {
	return html.replace(/<p><em>Series:[\s\S]*?<\/p>/g, '');
}

export function renderMarkdown(content: string): { html: string; toc: TocEntry[] } {
	return {
		html: stripManualSeriesNav(marked.parse(convertEmbeds(content)) as string),
		toc: buildToc(content),
	};
}

const SITE_ORIGIN = 'https://blog.nuphirho.dev';

// resolveCoverImage normalises a cover_image frontmatter value to an absolute
// URL. A bare filename or root-relative path is joined to the blog origin so it
// works as an og:image (social crawlers require an absolute URL) and resolves
// correctly regardless of the post's slug depth. Absolute URLs pass through.
export function resolveCoverImage(value: unknown): string | undefined {
	if (!value) return undefined;
	const s = String(value).trim();
	if (!s) return undefined;
	if (/^https?:\/\//i.test(s)) return s;
	return `${SITE_ORIGIN}/${s.replace(/^\//, '')}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function buildMeta(data: Record<string, any>, slug: string, content: string): PostMeta {
	return {
		title: String(data.title ?? ''),
		slug,
		subtitle: data.subtitle ? String(data.subtitle) : undefined,
		tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
		series: data.series ? String(data.series) : undefined,
		publishDate: String(data.publish_date),
		coverImage: resolveCoverImage(data.cover_image),
		coverVideo: parseCoverVideo(data.cover_video),
		readingTimeMinutes: readingTimeMinutes(content),
		linkedinUrl: data.linkedin_url ? String(data.linkedin_url) : undefined,
	};
}

async function postsDir(): Promise<string> {
	const { resolve } = await import('node:path');
	return resolve('..', 'posts');
}

async function parsePost(filename: string, dir: string): Promise<PostMeta | null> {
	const { readFile } = await import('node:fs/promises');
	const { resolve } = await import('node:path');
	const raw = await readFile(resolve(dir, filename), 'utf-8');
	const { data, content } = matter(raw);

	const today = new Date().toISOString().slice(0, 10);
	if (!isPostVisible(data, today)) return null;

	return buildMeta(data, String(data.slug ?? filename.replace(/\.md$/, '')), content);
}

export async function getAllPosts(): Promise<PostMeta[]> {
	const { readdir } = await import('node:fs/promises');
	const dir = await postsDir();
	const files = await readdir(dir);
	const mds = files.filter((f) => f.endsWith('.md'));
	const posts = await Promise.all(mds.map((f) => parsePost(f, dir)));
	return (posts.filter(Boolean) as PostMeta[]).sort(
		(a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
	);
}

export async function getPost(slug: string): Promise<Post | null> {
	if (!/^[\w-]+$/.test(slug)) return null;

	const { readdir, readFile } = await import('node:fs/promises');
	const { resolve } = await import('node:path');
	const dir = await postsDir();
	const files = await readdir(dir);
	const mds = files.filter((f) => f.endsWith('.md'));

	const allMeta: PostMeta[] = [];
	let target: { meta: PostMeta; content: string } | null = null;

	const today = new Date().toISOString().slice(0, 10);
	for (const file of mds) {
		const raw = await readFile(resolve(dir, file), 'utf-8');
		const { data, content } = matter(raw);

		if (!isPostVisible(data, today)) continue;

		const postSlug = String(data.slug ?? file.replace(/\.md$/, ''));
		const meta = buildMeta(data, postSlug, content);
		allMeta.push(meta);
		if (postSlug === slug) target = { meta, content };
	}

	if (!target) return null;

	let prevInSeries: { slug: string; title: string } | undefined;
	let nextInSeries: { slug: string; title: string } | undefined;

	if (target.meta.series) {
		const seriesPosts = allMeta
			.filter((p) => p.series === target!.meta.series)
			.sort((a, b) => new Date(a.publishDate).getTime() - new Date(b.publishDate).getTime());
		const idx = seriesPosts.findIndex((p) => p.slug === slug);
		if (idx > 0) prevInSeries = { slug: seriesPosts[idx - 1].slug, title: seriesPosts[idx - 1].title };
		if (idx < seriesPosts.length - 1) nextInSeries = { slug: seriesPosts[idx + 1].slug, title: seriesPosts[idx + 1].title };
	}

	return {
		...target.meta,
		...renderMarkdown(target.content),
		prevInSeries,
		nextInSeries,
	};
}

export async function getPostMarkdown(slug: string): Promise<string | null> {
	if (!/^[\w-]+$/.test(slug)) return null;

	const { readdir, readFile } = await import('node:fs/promises');
	const { resolve } = await import('node:path');
	const dir = await postsDir();
	const files = await readdir(dir);
	const mds = files.filter((f) => f.endsWith('.md'));

	const today = new Date().toISOString().slice(0, 10);
	for (const file of mds) {
		const raw = await readFile(resolve(dir, file), 'utf-8');
		const { data, content } = matter(raw);

		if (!isPostVisible(data, today)) continue;

		const postSlug = String(data.slug ?? file.replace(/\.md$/, ''));
		if (postSlug !== slug) continue;

		return content.trim();
	}

	return null;
}

export { formatDate } from './format.js';
