# Boring History

An intentionally plain, randomised history-reading website. Visitors are shown one long-form article at a time; the primary action is **Shuffle**.

## Stack

- Static HTML, CSS and vanilla JavaScript
- Node.js built-in modules only (no framework or runtime dependencies)
- Published story data in `content/stories.json`
- Static pages generated into `dist/`
- GitHub Actions builds and deploys the development preview to GitHub Pages

## Local build

Requires Node.js 20 or later.

```bash
npm run build
npm run check
```

The generated website is written to `dist/`. For a local preview, serve that folder with any static file server. The default local build uses the GitHub Pages project path `/boring-history`. When Cloudflare Pages sets `CF_PAGES=1`, the build automatically switches to root-relative paths and uses `https://randomboringhistory.pages.dev` as its default canonical origin.

## Adding and publishing a story

Add a reviewed story object to `content/stories.json` with:

- A unique lowercase `slug`
- `title`, `description`, `published`, `image`, and `imageAlt`
- `sections`, each with a heading and researched paragraphs
- `sources`, with descriptive titles and direct URLs
- `status: "draft"` while it is being edited, or `status: "scheduled"` with an ISO `publishAt` timestamp for the publishing queue

Place its final illustration in `public/images/`. A build automatically creates a permanent article page, adds published stories to the random generator, and includes their URLs in the XML sitemap. Drafts and future scheduled stories are excluded from public routes and the sitemap.

## Imported article archive

The folder `content/drafts/` preserves 30 separate JSON essay records numbered `001`–`030`, imported from the two Boring History PDF installments. Each essay remains in its own file, retaining the supplied text, section headings, source list, illustration brief, and editorial notes.

The explicit `content/live-archive.json` manifest activates these 30 records in the public build with a publication date of 12 December 2026. Only files listed in that manifest enter the live article pool; new files added to `content/drafts/` remain unpublished unless deliberately added to the manifest. The existing five records in `content/stories.json` are not rewritten, and the two future scheduled stories keep their original release dates.

Some essays carry editorial notes about overlapping subjects. They are included in the requested live pool, and those notes remain in the source records for later review. Each imported essay now has its own subject-specific engraved SVG illustration in `public/images/`, mapped automatically from its article slug.

## Publishing workflow

Every push to `main` triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`. It first builds and validates the Cloudflare Pages version, then builds and deploys the GitHub Pages development preview. Cloudflare Pages can separately connect to this same GitHub repository and deploy `dist/` on every push.

One-time setup: in GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.

A separate weekly workflow checks scheduled stories every Sunday at 04:30 UTC (10:00 India time). Due stories are marked published, committed, built, and deployed. This automation publishes content already written and reviewed; it does not generate or research new articles.

## Editorial standard

Stories should be researched, original, readable historical essays, not automatically generated filler. Keep claims proportionate to the evidence, include references at the end, distinguish documented facts from interpretation, and acknowledge uncertainty where relevant. Review each article and source before publication.

## Hosting and monetisation plan

Cloudflare Pages is the planned free primary host, using the project address `https://randomboringhistory.pages.dev`. GitHub Pages remains a development preview. No paid domain or hosting package is required for the initial public launch.

Cloudflare Pages Git integration settings: production branch `main`, build command `npm run build`, and build output directory `dist`. The build detects the `CF_PAGES=1` environment variable and switches to root-relative paths automatically. Its default canonical origin is `https://randomboringhistory.pages.dev`; if the Cloudflare project name changes, set the `SITE_URL` production environment variable to the actual `pages.dev` origin.

Google AdSense should only be added after the Cloudflare deployment is live and the site has been reviewed for content quality, navigation, privacy disclosures and policy compliance. Publisher IDs, verification tags and `ads.txt` entries must come from the user's own AdSense account and must never be guessed or committed as placeholders.
