// Click-to-play cover video. A post names a YouTube video by its 11 character
// ID in the cover_video front matter field. Only the ID is ever accepted, so
// nothing arbitrary reaches a URL or an attribute.

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function isYouTubeId(value: string): boolean {
	return YOUTUBE_ID_RE.test(value);
}

// Returns the ID when the front matter value is a string of exactly the right
// shape, and undefined for everything else (including full URLs).
export function parseCoverVideo(value: unknown): string | undefined {
	return typeof value === 'string' && isYouTubeId(value) ? value : undefined;
}

function assertId(id: string): void {
	if (!isYouTubeId(id)) throw new Error('Invalid YouTube video ID');
}

export function youtubeEmbedUrl(id: string): string {
	assertId(id);
	return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}

export function youtubeWatchUrl(id: string): string {
	assertId(id);
	return `https://www.youtube.com/watch?v=${id}`;
}
