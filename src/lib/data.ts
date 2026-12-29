// Everything the pages show. Each part comes from Notion when its database is set in .env (or in the GitHub workflow),
// and otherwise from the copy in this repo (src/content/blog and src/data/planning.json).
import { getCollection } from 'astro:content';
import localChecklists from '../data/checklist.json';
import localPlanning from '../data/planning.json';
import { notion } from '../notion/client';
import * as fromNotion from '../notion/source';
import { PHASES, PILLARS } from '../consts';
import { url } from './url';
import type { Checklist, Post, Session, Task } from './types';

export async function getPosts(): Promise<Post[]> {
	const posts: Post[] = notion.blog
		? await fromNotion.posts(notion.blog)
		: (await getCollection('blog')).map((e) => ({ id: e.id, ...e.data }));
	return [...posts].sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

/** The options of the blog filters: everything that exists in Notion, also without posts. */
export const getPostOptions = async () =>
	notion.blog ? fromNotion.postOptions(notion.blog) : { type: PILLARS, phase: PHASES, tag: [] as string[] };

/** One post with its content and neighbours. */
export async function getPost(id: string) {
	const posts = await getPosts();
	const i = posts.findIndex((p) => p.id === id);
	const post = posts[i];
	const raw = post.notionId
		? await fromNotion.postHtml(post.notionId)
		: ((await getCollection('blog')).find((e) => e.id === id)?.rendered?.html ?? '');
	return { post, newer: posts[i - 1], older: posts[i + 1], ...prepare(raw) };
}

const strip = (html: string) => html.replace(/<[^>]+>/g, '');

/** Splits off the AI log, gives the h2 headings an id for the contents list, and makes tables scrollable. */
function prepare(raw: string) {
	raw = raw.replace(/(href|src)="(\/[^"]*)"/g, (_, name, path) => `${name}="${url(path)}"`);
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

/** The checklists next to the planning. */
export const getChecklists = async (): Promise<Checklist[]> => (notion.home ? fromNotion.checklists(notion.home) : localChecklists);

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

/** The Monday of a day's week. */
const monday = (iso: string) => addDays(iso, -((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7));

/** Tasks without a date in Notion are left out. */
export async function getPlanning() {
	const all: Task[] = notion.planning ? await fromNotion.tasks(notion.planning) : localPlanning;
	const dated = all.filter((t) => t.date).sort((a, b) => a.date!.localeCompare(b.date!) || +isMilestone(b) - +isMilestone(a) || a.title.localeCompare(b.title));
	const between = (start: string, end: string) => dated.filter((t) => t.date! >= start && t.date! <= end);

	const weeks = WEEKS.map((w) => {
		const end = addDays(w.start, 6);
		const tasks = between(w.start, end);
		const milestones = tasks.filter(isMilestone);
		const work = tasks.filter((t) => !isMilestone(t));
		return {
			...w,
			end,
			friday: addDays(w.start, 4),
			milestone: milestones.filter((t) => t.olr.length).at(-1) ?? milestones.at(-1),
			total: work.length,
			done: work.filter((t) => t.status === 'done').length,
		};
	});

	// The week view runs from the first to the last week with something in it, and includes this week if it's close.
	const now = monday(today());
	let first = monday(dated[0]?.date ?? WEEKS[0].start);
	let last = monday(dated.at(-1)?.date ?? WEEKS[3].start);
	if (now < first && now >= addDays(first, -28)) first = now;
	if (now > last && now <= addDays(last, 28)) last = now;
	const calendar = [];
	for (let start = first; start <= last && calendar.length < 60; start = addDays(start, 7)) {
		const tasks = between(start, addDays(start, 6));
		const weekend = tasks.some((t) => t.date! > addDays(start, 4));
		calendar.push({
			start,
			total: tasks.length,
			project: weeks.find((w) => w.start === start),
			days: Array.from({ length: weekend ? 7 : 5 }, (_, i) => {
				const date = addDays(start, i);
				return { date, tasks: tasks.filter((t) => t.date === date) };
			}),
		});
	}
	// Opens on this week, or else on the next week with something in it.
	const open = Math.max(0, calendar.findIndex((w) => w.start >= now && w.total > 0));
	return {
		weeks,
		calendar,
		open: now > last ? calendar.length - 1 : open,
		thisWeek: calendar.findIndex((w) => w.start === now),
		milestones: dated.filter(isMilestone).map((t) => ({ ...t, project: weeks.find((w) => t.date! >= w.start && t.date! <= w.end) })),
	};
}

/** Today in Belgium, as yyyy-mm-dd. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels' }).format(new Date());

export function formatDate(date: Date | string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
	const d = typeof date === 'string' ? new Date(`${date.slice(0, 10)}T12:00:00Z`) : date;
	return d.toLocaleDateString('en-GB', { timeZone: 'Europe/Brussels', ...options });
}
