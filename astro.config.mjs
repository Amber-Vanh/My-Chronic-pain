// @ts-check
import { cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, envField } from 'astro/config';

const secret = () => envField.string({ context: 'server', access: 'secret', optional: true });

export default defineConfig({
	// The address on GitHub Pages: site + base. With an own domain, change `site` and remove `base`.
	site: 'https://amber-vanh.github.io',
	base: '/My-Chronic-pain',

	env: {
		schema: {
			NOTION_TOKEN: secret(),
			NOTION_BLOG_DB: secret(),
			NOTION_PLANNING_DB: secret(),
			NOTION_TIME_DB: secret(),
			NOTION_HOME_PAGE: secret(),
		},
	},

	integrations: [
		{
			// Photos from Notion are saved in public/notion while the pages are made, after public was copied.
			name: 'notion-files',
			hooks: {
				'astro:build:done': async ({ dir }) => {
					if (existsSync('public/notion')) await cp('public/notion', fileURLToPath(new URL('notion/', dir)), { recursive: true });
				},
			},
		},
	],
});
