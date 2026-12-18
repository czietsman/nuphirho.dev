import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CookiesPage from './cookies/+page.svelte';
import PrivacyPage from './privacy/+page.svelte';
import TermsPage from './terms/+page.svelte';

describe('privacy policy', () => {
	it('describes the personal data and request metadata that may be processed', () => {
		const body = render(PrivacyPage).body;

		expect(body).toContain('31 July 2026');
		expect(body).toContain('email address');
		expect(body).toContain('Google Fonts');
		expect(body).toContain('IP address');
		expect(body).toContain('page path and an aggregate view count');
		expect(body).not.toContain('We do not collect personal data.');
	});

	it('discloses the locally stored theme preference', () => {
		const body = render(PrivacyPage).body;

		expect(body).toContain('local storage');
		expect(body).toContain('theme preference');
	});
});

describe('cookie policy', () => {
	it('distinguishes cookies, local storage, and the cookie-free visitor counter', () => {
		const body = render(CookiesPage).body;

		expect(body).toContain('31 July 2026');
		expect(body).toContain('may set');
		expect(body).toContain('Local storage');
		expect(body).toContain('theme preference');
		expect(body).toContain('does not use cookies');
	});
});

describe('terms of use', () => {
	it('has the effective date, governing law, and contact address', () => {
		const body = render(TermsPage).body;

		expect(body).toContain('Terms of Use');
		expect(body).toContain('14 December 2026');
		expect(body).toContain('laws of South Africa');
		expect(body).toContain('mailto:contact@nuphirho.dev');
	});

	it('covers warranty, advice, intellectual property, and third-party links', () => {
		const body = render(TermsPage).body;

		expect(body).toContain('as is');
		expect(body).toContain('professional advice');
		expect(body).toContain('All rights reserved');
		expect(body).toContain('third-party');
	});
});

describe('footer links', () => {
	it('main site footer links to the terms page', () => {
		const layout = readFileSync(new URL('./+layout.svelte', import.meta.url), 'utf8');

		expect(layout).toContain('<a href="/terms">Terms</a>');
	});

	it('blog footer links to the terms page on the main site', () => {
		const layout = readFileSync(
			new URL('../../../blog/src/routes/+layout.svelte', import.meta.url),
			'utf8'
		);

		expect(layout).toContain('<a href="https://nuphirho.dev/terms">Terms</a>');
	});
});
