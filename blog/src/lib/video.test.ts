import { describe, it, expect } from 'vitest';
import { isYouTubeId, parseCoverVideo, youtubeEmbedUrl, youtubeWatchUrl } from './video.js';

describe('isYouTubeId', () => {
	it.each(['aaaaaaaaaaa', 'A1b2C3d4E5f', 'a-b_c-d_e-f'])('accepts %s', (id) => {
		expect(isYouTubeId(id)).toBe(true);
	});

	it.each([
		['too short', 'aaaaaaaaaa'],
		['too long', 'aaaaaaaaaaaa'],
		['a full URL', 'https://www.youtube.com/watch?v=aaaaaaaaaaa'],
		['a short URL', 'https://youtu.be/aaaaaaaaaaa'],
		['a space', 'aaaaa aaaaa'],
		['a quote', 'aaaaa"aaaaa'],
		['an angle bracket', 'aaaaa<aaaaa'],
		['a trailing newline', 'aaaaaaaaaaa\n'],
		['an empty string', ''],
	])('rejects %s', (_label, id) => {
		expect(isYouTubeId(id)).toBe(false);
	});
});

describe('parseCoverVideo', () => {
	it('returns a valid ID unchanged', () => {
		expect(parseCoverVideo('aaaaaaaaaaa')).toBe('aaaaaaaaaaa');
	});

	it.each([undefined, null, 12345678901, true, ['aaaaaaaaaaa'], 'https://youtu.be/aaaaaaaaaaa'])(
		'ignores %j',
		(value) => {
			expect(parseCoverVideo(value)).toBeUndefined();
		}
	);
});

describe('YouTube URL builders', () => {
	it('builds the privacy-enhanced embed URL with autoplay and no related videos', () => {
		expect(youtubeEmbedUrl('aaaaaaaaaaa')).toBe(
			'https://www.youtube-nocookie.com/embed/aaaaaaaaaaa?autoplay=1&rel=0'
		);
	});

	it('builds the watch URL', () => {
		expect(youtubeWatchUrl('aaaaaaaaaaa')).toBe('https://www.youtube.com/watch?v=aaaaaaaaaaa');
	});

	it('refuses to build a URL from an invalid ID', () => {
		expect(() => youtubeEmbedUrl('x"><script>')).toThrow();
		expect(() => youtubeWatchUrl('https://evil.example')).toThrow();
	});
});
