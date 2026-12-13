import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import CoverVideo from './CoverVideo.svelte';

const props = { id: 'aaaaaaaaaaa', title: 'A post', poster: 'https://blog.nuphirho.dev/hero.png' };

describe('CoverVideo before play', () => {
	it('shows a labelled play button over the local poster', async () => {
		const { container } = render(CoverVideo, props);
		const button = await screen.findByRole('button', { name: 'Play the video' });

		expect(button.tagName).toBe('BUTTON');
		expect(button.getAttribute('type')).toBe('button');
		expect(container.querySelector('img')).toHaveAttribute('src', props.poster);
	});

	it('loads nothing from YouTube: no iframe, script or third-party image', async () => {
		const { container } = render(CoverVideo, props);
		await screen.findByRole('button');

		expect(container.querySelector('iframe')).toBeNull();
		expect(container.querySelector('script')).toBeNull();
		expect(container.innerHTML).not.toContain('ytimg');
		expect(container.querySelector('img')?.getAttribute('src')).not.toContain('youtube');
	});
});

describe('CoverVideo on play', () => {
	it('swaps the poster for a privacy-enhanced autoplay iframe', async () => {
		const { container } = render(CoverVideo, props);
		await fireEvent.click(await screen.findByRole('button', { name: 'Play the video' }));
		const frame = container.querySelector('iframe');

		expect(frame).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/aaaaaaaaaaa?autoplay=1&rel=0');
		expect(frame).toHaveAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
		expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
		expect(frame).toHaveAttribute('loading', 'lazy');
		expect(frame).toHaveAttribute('title', 'A post');
		expect(container.querySelector('button')).toBeNull();
		expect(container.querySelector('img')).toBeNull();
	});

	it('moves keyboard focus to the player', async () => {
		const { container } = render(CoverVideo, props);
		await fireEvent.click(await screen.findByRole('button'));

		await expect.poll(() => document.activeElement).toBe(container.querySelector('iframe'));
	});
});

describe('CoverVideo without a poster', () => {
	it('shows only a titled link to the video, with no iframe or button', async () => {
		const { container } = render(CoverVideo, { id: 'aaaaaaaaaaa', title: 'A post' });
		const link = screen.getByRole('link', { name: /A post/ });

		expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=aaaaaaaaaaa');
		expect(link).toHaveAttribute('rel', 'noopener noreferrer');
		expect(container.querySelector('iframe')).toBeNull();
		expect(container.querySelector('button')).toBeNull();
		expect(container.querySelector('img')).toBeNull();
	});
});
