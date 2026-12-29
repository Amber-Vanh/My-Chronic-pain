// Turns the rows of the Notion databases into the types in src/lib/types.ts.
import type { CheckItem, Checklist, Post, Session, Task } from '../lib/types';
import { extractNotionId } from '@notionhq/client';
import type { BlockObjectResponse } from '@notionhq/client';
import { cached } from './cache';
import { blocksToHtml, children, databaseOptions, fileRoute, normalize, plain, postLinks, properties, queryDatabase, slugify } from './client';
import { PROPERTIES } from './config';
import { keepFiles } from './files';

const compact = (id: string) => id.replace(/-/g, '');
/** The end of a Notion id. (The start is the same for pages made around the same time.) */
export const shortId = (id: string) => compact(id).slice(-6);

export function posts(database: string): Promise<Post[]> {
	return cached(`posts:${database}`, async () => {
		const P = PROPERTIES.blog;
		const now = new Date().toISOString();
		const list: Post[] = [];
		for (const page of await queryDatabase(database)) {
			const p = properties(page);
			const title = p.title(P.title);
			if (!title) continue;
			if (p.has(P.published) && !p.checkbox(P.published)) continue;
			const planned = p.date(P.date)?.start;
			// A publish date in the future keeps a post hidden until that day.
			if (planned && planned > now) continue;

			const own = p.file(P.cover);
			const external = page.cover?.type === 'external' ? page.cover.external.url : undefined;
			const cover = own ? (own.hosted ? fileRoute('cover', page.id) : own.url) : page.cover ? (external ?? fileRoute('cover', page.id)) : undefined;
			list.push({
				id: `${slugify(title)}-${shortId(page.id)}`,
				notionId: page.id,
				title,
				summary: p.text(P.summary),
				date: new Date(planned ?? page.created_time),
				pillar: p.text(P.pillar) || 'Process',
				phase: p.text(P.phase),
				tags: p.names(P.tags),
				cover: cover && (await keepFiles(cover)),
			});
		}
		// Lets links between posts in Notion point to the post on this site.
		postLinks.clear();
		for (const post of list) postLinks.set(compact(post.notionId!), `/blog/${post.id}/`);
		return list;
	});
}

/** Every type, phase and tag that exists in Notion, also the ones no post uses yet. */
export const postOptions = (database: string) =>
	cached(`options:${database}`, async () => {
		const options = await databaseOptions(database);
		const of = (names: readonly string[]) => {
			const key = names.map((n) => Object.keys(options).find((k) => k.toLowerCase().trim() === n.toLowerCase())).find(Boolean);
			return key ? options[key] : [];
		};
		const { pillar, phase, tags } = PROPERTIES.blog;
		return { type: of(pillar), phase: of(phase), tag: of(tags) };
	});

export const postHtml = (pageId: string) => cached(`content:${pageId}`, async () => keepFiles(await blocksToHtml(pageId)));

export function tasks(database: string): Promise<Task[]> {
	return cached(`planning:${database}`, async () => {
		const P = PROPERTIES.planning;
		return (await queryDatabase(database)).flatMap((page) => {
			const p = properties(page);
			const title = p.title(P.title);
			if (!title) return [];
			return [
				{
					title,
					date: p.date(P.date)?.start.slice(0, 10),
					status: normalize(p.text(P.status)) || 'to do',
					priority: p.text(P.priority),
					criteria: p.text(P.criteria).split('\n').map((c) => c.trim()).filter(Boolean),
					olr: p.names(P.olr),
				},
			];
		});
	});
}

export function sessions(database: string): Promise<Session[]> {
	return cached(`time:${database}`, async () => {
		const P = PROPERTIES.time;
		return (await queryDatabase(database)).flatMap((page) => {
			const p = properties(page);
			const hours = p.number(P.hours);
			if (!hours) return [];
			return [
				{
					title: p.title(P.title) || 'Untitled session',
					date: (p.date(P.date)?.start ?? page.created_time).slice(0, 10),
					hours,
					activity: p.text(P.activity) || 'Other',
					notes: p.text(P.notes),
				},
			];
		});
	});
}

type ToDo = Extract<BlockObjectResponse, { type: 'to_do' }>;

async function checkItem(block: ToDo): Promise<CheckItem> {
	const inner = block.has_children ? await children(block.id) : [];
	return {
		text: plain(block.to_do.rich_text),
		done: block.to_do.checked,
		items: (await Promise.all(inner.filter((b) => b.type === 'to_do').map(checkItem))).filter((i) => i.text),
	};
}

/** Every heading like "WEEK 01" on the page, also inside columns, with the to-dos under it. */
export function checklists(page: string): Promise<Checklist[]> {
	const walk = async (id: string): Promise<Checklist[]> => {
		const lists: Checklist[] = [];
		let list: Checklist | undefined;
		for (const block of await children(id)) {
			if (block.type === 'column_list' || block.type === 'column') {
				lists.push(...(await walk(block.id)));
			} else if (block.type.startsWith('heading_')) {
				const value = (block as unknown as Record<string, { rich_text: Parameters<typeof plain>[0] }>)[block.type];
				const title = plain(value.rich_text).trim();
				const week = /^week\s*0*(\d+)/i.exec(title)?.[1];
				list = week ? { title, week: Number(week), items: [] } : undefined;
				if (list) lists.push(list);
				// A heading that folds open has its to-dos inside it.
				if (list && block.has_children) {
					const inner = (await children(block.id)).filter((b) => b.type === 'to_do');
					list.items.push(...(await Promise.all(inner.map(checkItem))));
				}
			} else if (block.type === 'to_do' && list) {
				const item = await checkItem(block);
				if (item.text) list.items.push(item);
			}
		}
		return lists;
	};
	return cached(`checklist:${page}`, async () => (await walk(extractNotionId(page) ?? page)).filter((l) => l.items.length));
}
