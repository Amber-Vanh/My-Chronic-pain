// @ts-check
import vercel from '@astrojs/vercel';
import { cacheVercel } from '@astrojs/vercel/cache';
import { defineConfig, envField } from 'astro/config';

const secret = () => envField.string({ context: 'server', access: 'secret', optional: true });

export default defineConfig({
	// Replace with the real URL once the site is online.
	site: 'https://example.com',
	// Pages are rendered when someone visits, so changes in Notion show up without a rebuild.
	output: 'server',
	adapter: vercel(),

	// Vercel keeps each page for up to a minute and refreshes it in the background.
	// The Notion webhook (src/pages/api/notion-webhook.ts) clears it as soon as something changes.
	cache: { provider: cacheVercel() },
	routeRules: {
		'/': { maxAge: 60, swr: 600, tags: ['notion'] },
		'/[...path]': { maxAge: 60, swr: 600, tags: ['notion'] },
		// Notion's own file links are valid for an hour.
		'/notion/file/[...path]': { maxAge: 1800 },
	},

	env: {
		schema: {
			NOTION_TOKEN: secret(),
			NOTION_BLOG_DB: secret(),
			NOTION_PLANNING_DB: secret(),
			NOTION_TIME_DB: secret(),
			NOTION_HOME_PAGE: secret(),
			NOTION_WEBHOOK_SECRET: secret(),
		},
	},
});
