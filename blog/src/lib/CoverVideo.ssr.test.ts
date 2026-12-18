// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { render } from 'svelte/server';
import CoverVideo from './CoverVideo.svelte';

describe('CoverVideo prerendered HTML (what a browser without JavaScript sees)', () => {
	const { body } = render(CoverVideo, {
		props: { id: 'aaaaaaaaaaa', title: 'A post', poster: 'https://blog.nuphirho.dev/hero.png' }
	});

	it('is a plain new-tab link to YouTube, not a button', () => {
		expect(body).toContain('href="https://www.youtube.com/watch?v=aaaaaaaaaaa"');
		expect(body).toContain('target="_blank"');
		expect(body).toContain('rel="noopener noreferrer"');
		expect(body).toContain('aria-label="Play the video"');
		expect(body).not.toContain('<button');
	});

	it('contains no iframe, script or third-party image', () => {
		expect(body).not.toContain('<iframe');
		expect(body).not.toContain('<script');
		expect(body).not.toContain('youtube-nocookie');
		expect(body).toContain('src="https://blog.nuphirho.dev/hero.png"');
	});
});

describe('CoverVideo prerendered HTML without a poster', () => {
	const { body } = render(CoverVideo, { props: { id: 'aaaaaaaaaaa', title: 'A post' } });

	it('is a titled new-tab link to YouTube, with no button, image or iframe', () => {
		expect(body).toContain('href="https://www.youtube.com/watch?v=aaaaaaaaaaa"');
		expect(body).toContain('target="_blank"');
		expect(body).toContain('aria-label="Play the video"');
		expect(body).toContain('A post');
		expect(body).not.toContain('<button');
		expect(body).not.toContain('<img');
		expect(body).not.toContain('<iframe');
	});
});
