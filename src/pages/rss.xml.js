import rss from '@astrojs/rss';
import { SITE } from '../consts';
import { getPosts } from '../lib/data';

export async function GET(context) {
	const posts = await getPosts();
	return rss({
		title: SITE.title,
		description: SITE.description,
		site: context.site,
		items: posts.map((p) => ({ title: p.title, description: p.summary, pubDate: p.date, link: `/blog/${p.id}/` })),
	});
}
