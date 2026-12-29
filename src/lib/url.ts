const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** A link within this site. On GitHub Pages the site lives in a folder, so every link needs that folder in front. */
export const url = (path: string) => (path.startsWith('/') ? base + path : path);
