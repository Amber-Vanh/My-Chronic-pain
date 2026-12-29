import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

// A copy of the blog posts, used when Notion isn't connected.
const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '*.md' }),
	schema: z.object({
		title: z.string(),
		summary: z.string(),
		date: z.coerce.date(),
		pillar: z.string(),
		phase: z.string(),
		tags: z.array(z.string()),
	}),
});

export const collections = { blog };
