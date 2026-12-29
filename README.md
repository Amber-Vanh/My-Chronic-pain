# More than a number

The blog of my passion project about chronic pain. I write in Notion; this site shows it.
Whatever I change in Notion appears on the site by itself, usually within 5 to 20 minutes.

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

Then open http://localhost:4321/My-Chronic-pain/. Without a Notion token the site shows the copy of 29 December 2026
in `src/content/blog` and `src/data`. That copy doesn't change by itself.

## 1. Connect Notion

1. Go to [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and make a new
   **internal** integration with only *Read content*. Copy its secret.
2. In Notion, open the *Passion Project* page: `•••` → *Connections* → add the integration.
3. Copy `.env.example` to `.env` and paste the secret after `NOTION_TOKEN=`. The databases and
   the page are already filled in. Never commit `.env`.
4. Run `npm run notion:inspect`. Every line should have a ✓.
5. Restart `npm run dev`. Change something in Notion and reload the page.

## 2. The website

https://amber-vanh.github.io/My-Chronic-pain/

GitHub Pages hosts the site. [The workflow](.github/workflows/deploy.yml) builds it again after every push and
every 5 minutes (GitHub is often a bit later), with whatever is in Notion at that moment.

To connect Notion, add the secret from step 1 on GitHub: *Settings → Secrets and variables → Actions →
New repository secret*, with the name `NOTION_TOKEN`. Without it, the site shows the copy in this repo.

- **Update right now:** *Actions → Publish the site → Run workflow*.
- **If a build fails**, the last good version stays online. The reason is under *Actions*.
- GitHub pauses the automatic updates after 60 days without a push. *Actions* then shows a button to turn them on.

## Hiding a post until it's ready

Every row in *Blog Posts* with a title is public, also while I'm still writing it. Two ways to hide one:

- Add a checkbox property called **Published** to the database. From then on, only checked posts are shown.
- Give the post a *Publish date* in the future. It appears on that day.

A hidden post is not on the website, but this repo is public: don't put private things in `src` or `public`.

## Good to know

- A new *Pillar*, *Phase* or *Tag* in Notion becomes a filter on the blog, also when no post uses it yet.
- A checklist under a heading *WEEK 02* shows next to week 2. A week without one shows the last one before it.
- Posts without a *Cover* in Notion get a picture from `public/images/art` that fits the title or type.
- Posts are sorted by *Publish date*. Without one, the day the page was made in Notion is used.
- The site asks Google not to list it. Change `searchable` in `src/consts.ts` to change that.
- Renamed a property in Notion? Add the new name in `src/notion/config.ts`.
