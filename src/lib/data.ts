// Everything the pages show. Each part comes from Notion when its database is set in .env (or on Vercel),
// and otherwise from the copy in this repo (src/content/blog and src/data/planning.json).
import { getCollection } from 'astro:content';
import localPlanning from '../data/planning.json';
import { notion } from '../notion/client';
import * as fromNotion from '../notion/source';
import type { Post, Session, Task } from './types';

export async function getPosts(): Promise<Post[]> {
	const posts: Post[] = notion.blog
		? await fromNotion.posts(notion.blog)
		: (await getCollection('blog')).map((e) => ({ id: e.id, ...e.data }));
	return [...posts].sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

/** One post with its content and neighbours. A renamed post is found by the id at the end of its old link. */
export async function getPost(id: string) {
	const posts = await getPosts();
	const i = posts.findIndex((p) => p.id === id);
	if (i < 0) {
		const moved = posts.find((p) => p.id.slice(-7) === id.slice(-7) && /-[0-9a-f]{6}$/.test(id));
		return moved ? { moved: moved.id } : undefined;
	}
	const post = posts[i];
	const raw = post.notionId
		? await fromNotion.postHtml(post.notionId)
		: ((await getCollection('blog')).find((e) => e.id === id)?.rendered?.html ?? '');
	return { post, newer: posts[i - 1], older: posts[i + 1], ...prepare(raw) };
}

const strip = (html: string) => html.replace(/<[^>]+>/g, '');

/** Splits off the AI log, gives the h2 headings an id for the contents list, and makes tables scrollable. */
function prepare(raw: string) {
	const minutes = Math.max(1, Math.round(strip(raw).split(/\s+/).length / 220));
	const at = raw.search(/(<hr\s*\/?>\s*)?<h2[^>]*>\s*AI log\s*<\/h2>/i);
	const main = at < 0 ? raw : raw.slice(0, at);
	const aiLog = at < 0 ? '' : raw.slice(at).replace(/^(<hr\s*\/?>\s*)?<h2[^>]*>.*?<\/h2>/is, '');
	const headings: { id: string; html: string }[] = [];
	const html = main
		.replace(/<h2[^>]*>(.*?)<\/h2>/gs, (_, inner: string) => {
			const id = `part-${headings.length + 1}`;
			headings.push({ id, html: strip(inner) });
			return `<h2 id="${id}">${inner}</h2>`;
		})
		.replace(/<table>/g, '<div class="table" tabindex="0"><table>')
		.replace(/<\/table>/g, '</table></div>');
	return { html, aiLog, headings, minutes };
}

export const getSessions = async (): Promise<Session[]> =>
	notion.time ? [...(await fromNotion.sessions(notion.time))].sort((a, b) => b.date.localeCompare(a.date)) : [];

export const isMilestone = (t: Task) => t.status === 'milestone' || t.olr.length > 0 || t.criteria.length > 0;

/** The four weeks of the project, as in the plan of attack. The tasks themselves come from Notion. */
const WEEKS = [
	{ n: 1, start: '2027-01-04', title: 'I explore the field' },
	{ n: 2, start: '2027-01-11', title: 'I collect lived experience' },
	{ n: 3, start: '2027-01-18', title: 'I analyse and map' },
	{ n: 4, start: '2027-01-25', title: 'I choose and present' },
];

const addDays = (iso: string, days: number) => {
	const d = new Date(`${iso}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + days);
	return d.toISOString().slice(0, 10);
};

export async function getPlanning() {
	const all: Task[] = notion.planning ? await fromNotion.tasks(notion.planning) : localPlanning;

	// Something that returns almost daily (the pain diary) is one line per week instead of a card per day.
	const count = new Map<string, number>();
	for (const t of all) count.set(t.title, (count.get(t.title) ?? 0) + 1);
	const isDaily = (t: Task) => count.get(t.title)! >= 8;

	const weeks = WEEKS.map((w) => {
		const end = addDays(w.start, 6);
		const inWeek = all.filter((t) => t.date && t.date >= w.start && t.date <= end);
		const tasks = inWeek.filter((t) => !isDaily(t));
		const weekend = tasks.some((t) => t.date! > addDays(w.start, 4));
		return {
			...w,
			end,
			days: Array.from({ length: weekend ? 7 : 5 }, (_, i) => {
				const date = addDays(w.start, i);
				return { date, tasks: tasks.filter((t) => t.date === date).sort((a, b) => +isMilestone(b) - +isMilestone(a)) };
			}),
			daily: [...new Set(inWeek.filter(isDaily).map((t) => t.title))],
			milestone: tasks.filter((t) => isMilestone(t) && t.olr.length).at(-1) ?? tasks.filter(isMilestone).at(-1),
			total: inWeek.filter((t) => !isMilestone(t)).length,
			done: inWeek.filter((t) => !isMilestone(t) && t.status === 'done').length,
		};
	});
	const placed = (t: Task) => t.date && t.date >= WEEKS[0].start && t.date <= weeks[3].end;
	return { weeks, other: all.filter((t) => !placed(t)) };
}

/** Today in Belgium, as yyyy-mm-dd. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels' }).format(new Date());

export function formatDate(date: Date | string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
	const d = typeof date === 'string' ? new Date(`${date.slice(0, 10)}T12:00:00Z`) : date;
	return d.toLocaleDateString('en-GB', { timeZone: 'Europe/Brussels', ...options });
}
