# More than a number

The blog of my passion project about chronic pain. I write in Notion; this site shows it.
Whatever I change in Notion appears on the site by itself, without rebuilding or deploying.

Made with [Astro](https://astro.build) and the Notion API. The Notion connection is based on our
[BAP Team 11 blog](https://github.com/ArnoBoriau/BAP_A-W_Team11).

| Page | Comes from |
| --- | --- |
| Blog, and the posts on the home page | the *Blog Posts* database |
| Planning, and the four weeks on the home page | the *Planning* database |
| Checklist next to the planning | the to-dos under headings like *WEEK 01* on the *Passion Project* page |
| Hours (in the menu once there are hours) | the *Time tracking* database |
| About, the question and the pain descriptions | `src/consts.ts` |

## Run it

```bash
nvm use        # Node 24, see .nvmrc (first time: nvm install)
npm install
npm run dev
```

Then open http://localhost:4321. Without a Notion token the site shows the copy of 29 December 2026
in `src/content/blog` and `src/data`. That copy doesn't change by itself.

## 1. Connect Notion

1. Go to [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and make a new
   **internal** integration with only *Read content*. Copy its secret.
2. In Notion, open the *Passion Project* page: `•••` → *Connections* → add the integration.
3. Copy `.env.example` to `.env` and paste the secret after `NOTION_TOKEN=`. The databases and
   the page are already filled in. Never commit `.env`.
4. Run `npm run notion:inspect`. Every line should have a ✓.
5. Restart `npm run dev`. Change something in Notion and reload the page.

## 2. Put it online (Vercel)

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com): *Add New → Project* and import it.
3. Under *Environment Variables*, add `NOTION_TOKEN`, `NOTION_BLOG_DB`, `NOTION_PLANNING_DB`,
   `NOTION_TIME_DB` and `NOTION_HOME_PAGE` from `.env`.
4. Deploy, and put the address you get in `site` in `astro.config.mjs`.

Changes in Notion now show up after about a minute. Reload twice if you still see the old page.

## 3. Updates within seconds (optional)

1. In the integration's settings, open *Webhooks* and subscribe
   `https://<the-site>/api/notion-webhook` to the page and database events.
2. Notion sends a token once. Find it in Vercel under *Logs* and paste it in Notion to verify.
3. Add the same token in Vercel as `NOTION_WEBHOOK_SECRET` and redeploy.

## Hiding a post until it's ready

Every row in *Blog Posts* with a title is public, also while I'm still writing it. Two ways to hide one:

- Add a checkbox property called **Published** to the database. From then on, only checked posts are shown.
- Give the post a *Publish date* in the future. It appears on that day.

## Good to know

- A new *Pillar*, *Phase* or *Tag* in Notion becomes a filter on the blog as soon as a post uses it.
- A checklist under a heading *WEEK 02* shows next to week 2. A week without one shows the last one before it.
- Posts without a *Cover* in Notion get a picture from `public/images/art` that fits the title or type.
- Posts are sorted by *Publish date*. Without one, the day the page was made in Notion is used.
- The site asks Google not to list it. Change `searchable` in `src/consts.ts` to change that.
- Renamed a property in Notion? Add the new name in `src/notion/config.ts`.
