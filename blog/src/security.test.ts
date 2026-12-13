import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { handle } from './hooks.server.js';

const EXPECTED_CSP = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline'",
	"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
	"font-src 'self' https://fonts.gstatic.com",
	"img-src 'self' data:",
	"connect-src 'self'",
	'frame-src https://www.youtube-nocookie.com',
	"object-src 'none'",
	"base-uri 'self'",
	"frame-ancestors 'none'",
	"form-action 'self'",
	'upgrade-insecure-requests'
].join('; ');

describe('content security policy', () => {
	it('is exactly the expected policy in the response header', async () => {
		const response = await handle({ event: {} as never, resolve: async () => new Response('ok') });

		expect(response.headers.get('content-security-policy')).toBe(EXPECTED_CSP);
	});

	it('is byte-identical in the static _headers file', () => {
		const line = readFileSync('_headers', 'utf8')
			.split('\n')
			.find((l) => l.trim().startsWith('Content-Security-Policy:'));

		expect(line?.trim()).toBe(`Content-Security-Policy: ${EXPECTED_CSP}`);
	});

	it('allows only fonts, and the privacy-enhanced YouTube frame, as third-party origins', () => {
		const origins = new Set(EXPECTED_CSP.match(/https:\/\/[a-z.-]+/g));

		expect([...origins].sort()).toEqual([
			'https://fonts.googleapis.com',
			'https://fonts.gstatic.com',
			'https://www.youtube-nocookie.com'
		]);
	});

	it('keeps the blog itself unframeable', async () => {
		const response = await handle({ event: {} as never, resolve: async () => new Response('ok') });

		expect(response.headers.get('x-frame-options')).toBe('DENY');
		expect(EXPECTED_CSP).toContain("frame-ancestors 'none'");
	});
});

describe('public response security', () => {
	it('sets the browser security baseline', async () => {
		const response = await handle({
			event: {} as never,
			resolve: async () => new Response('ok')
		});

		expect(response.headers.get('strict-transport-security')).toContain('max-age=63072000');
		expect(response.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
		expect(response.headers.get('content-security-policy')).toContain('https://fonts.googleapis.com');
		expect(response.headers.get('content-security-policy')).toContain('https://fonts.gstatic.com');
		expect(response.headers.get('permissions-policy')).toBe('camera=(), microphone=(), geolocation=()');
	});

	it('publishes the same baseline for static responses', () => {
		const headers = readFileSync('_headers', 'utf8');

		expect(headers).toContain('Strict-Transport-Security: max-age=63072000; includeSubDomains; preload');
		expect(headers).toContain("frame-ancestors 'none'");
		expect(headers).toContain('X-Frame-Options: DENY');
		expect(headers).toContain('Permissions-Policy: camera=(), microphone=(), geolocation=()');
	});

	it('publishes a current security contact', () => {
		const security = readFileSync('static/.well-known/security.txt', 'utf8');

		expect(security).toContain('Contact: mailto:security@nuphirho.dev');
		expect(security).toContain('Expires: 2027-09-29T00:00:00Z');
		expect(security).toContain('Canonical: https://blog.nuphirho.dev/.well-known/security.txt');
	});
});
