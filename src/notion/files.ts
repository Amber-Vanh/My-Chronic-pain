// Links to files in Notion expire after an hour, so the site keeps its own copy of every photo and file.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { cached } from './cache';
import { blockFileUrl, coverUrl, rowImageUrl } from './client';
import { PROPERTIES } from './config';

const FOLDER = 'public/notion';

function save(kind: string, id: string): Promise<string> {
	return cached(`file:${kind}:${id}`, async () => {
		const link = await (kind === 'block' ? blockFileUrl(id) : kind === 'cover' ? coverUrl(id, PROPERTIES.blog.cover) : rowImageUrl(id));
		const response = link ? await fetch(link) : undefined;
		// Stops the build, so the last good version of the site stays online.
		if (!link || !response?.ok) throw new Error(`Could not download the ${kind} file ${id} from Notion (${response?.status ?? 'no link'}).`);

		let data: Uint8Array = new Uint8Array(await response.arrayBuffer());
		let extension = /\.([a-z0-9]{1,5})$/i.exec(new URL(link).pathname)?.[1].toLowerCase() ?? 'bin';
		if (/^(jpe?g|png|webp|heic|avif|tiff?)$/.test(extension) || response.headers.get('content-type')?.match(/^image\/(jpeg|png|webp)/)) {
			// Smaller, turned the right way up, and without hidden details like the place a photo was taken.
			data = await sharp(data).rotate().resize({ width: 2000, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
			extension = 'webp';
		}
		await mkdir(FOLDER, { recursive: true });
		await writeFile(`${FOLDER}/${kind}-${id}.${extension}`, data);
		return `/notion/${kind}-${id}.${extension}`;
	});
}

/** Saves every Notion file that a text links to, and points the links to the copies. */
export async function keepFiles(text: string): Promise<string> {
	const links = [...new Set(text.match(/\/notion\/file\/\w+\/[0-9a-f-]+/g) ?? [])];
	const copies = new Map<string, string>();
	for (const link of links) {
		const [kind, id] = link.split('/').slice(3);
		copies.set(link, await save(kind, id));
	}
	return text.replace(/\/notion\/file\/\w+\/[0-9a-f-]+/g, (link) => copies.get(link)!);
}
