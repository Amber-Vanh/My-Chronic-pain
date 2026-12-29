// Checks the Notion connection: can the site read each database, and does it find the properties it needs?
// Run with `npm run notion:inspect` after filling in .env.
import { Client, collectAllDataSourceRows, extractNotionId } from '@notionhq/client';
import { PROPERTIES } from '../src/notion/config.ts';

const OPTIONAL = ['blog.cover', 'blog.published'];
const databases = { blog: 'NOTION_BLOG_DB', planning: 'NOTION_PLANNING_DB', time: 'NOTION_TIME_DB' } as const;

if (!process.env.NOTION_TOKEN) {
	console.error('NOTION_TOKEN is missing. Copy .env.example to .env and paste the token in it.');
	process.exit(1);
}
const notion = new Client({ auth: process.env.NOTION_TOKEN });

for (const [part, key] of Object.entries(databases) as [keyof typeof databases, string][]) {
	const value = process.env[key]?.trim();
	console.log(`\n${part} (${key})`);
	if (!value) {
		console.log('  not set, the site uses the copy in the repo');
		continue;
	}
	try {
		const db = await notion.databases.retrieve({ database_id: extractNotionId(value) ?? value });
		for (const source of 'data_sources' in db ? db.data_sources : []) {
			const ds = await notion.dataSources.retrieve({ data_source_id: source.id });
			const names = Object.keys(ds.properties);
			const rows = await collectAllDataSourceRows(notion, { data_source_id: source.id });
			console.log(`  ✓ ${source.name}: ${rows.length} rows`);
			for (const [field, options] of Object.entries(PROPERTIES[part]) as [string, readonly string[]][]) {
				const hit = options.map((o) => names.find((n) => n.toLowerCase().trim() === o.toLowerCase())).find(Boolean);
				const missing = OPTIONAL.includes(`${part}.${field}`) ? '– not in Notion (optional)' : '✗ not found, add its name to src/notion/config.ts';
				console.log(`    ${field.padEnd(10)} ${hit ? `✓ ${hit}` : missing}`);
			}
		}
	} catch (error) {
		console.log(`  ✗ ${error instanceof Error ? error.message : error}`);
		console.log('    Did you give the integration access? In Notion: ••• → Connections.');
	}
}

const home = process.env.NOTION_HOME_PAGE?.trim();
console.log('\nchecklist (NOTION_HOME_PAGE)');
if (!home) console.log('  not set, the planning shows the checklist from the repo');
else {
	try {
		await notion.pages.retrieve({ page_id: extractNotionId(home) ?? home });
		console.log('  ✓ the page can be read');
	} catch (error) {
		console.log(`  ✗ ${error instanceof Error ? error.message : error}`);
	}
}
