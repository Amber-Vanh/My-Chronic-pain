import rss from '@astrojs/rss';
import { SITE } from '../consts';
import { getPosts } from '../lib/data';
import { url } from '../lib/url';

export async function GET(context) {
	const posts = await getPosts();
	return rss({
		title: SITE.title,
		description: SITE.description,
		site: new URL(url('/'), context.site),
		items: posts.map((p) => ({ title: p.title, description: p.summary, pubDate: p.date, link: url(`/blog/${p.id}/`) })),
	});
}
