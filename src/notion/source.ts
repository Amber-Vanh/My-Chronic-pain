// Turns the rows of the Notion databases into the types in src/lib/types.ts.
import type { Post, Session, Task } from '../lib/types';
import { cached } from './cache';
import { blocksToHtml, fileRoute, normalize, postLinks, properties, queryDatabase, slugify } from './client';
import { PROPERTIES } from './config';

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
			list.push({
				id: `${slugify(title)}-${shortId(page.id)}`,
				notionId: page.id,
				title,
				summary: p.text(P.summary),
				date: new Date(planned ?? page.created_time),
				pillar: p.text(P.pillar) || 'Process',
				phase: p.text(P.phase),
				tags: p.names(P.tags),
				cover: own ? (own.hosted ? fileRoute('cover', page.id) : own.url) : page.cover ? (external ?? fileRoute('cover', page.id)) : undefined,
			});
		}
		// Lets links between posts in Notion point to the post on this site.
		postLinks.clear();
		for (const post of list) postLinks.set(compact(post.notionId!), `/blog/${post.id}/`);
		return list;
	});
}

export const postHtml = (pageId: string) => cached(`content:${pageId}`, () => blocksToHtml(pageId));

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
