# Boring History

An intentionally plain, randomised history-reading website. Visitors are shown one long-form article at a time; the only primary action is **Generate Another Boring History**.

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

The generated website is written to `dist/`. For a local preview, serve that folder with any static file server. The default build uses the GitHub Pages project path `/boring-history`; the workflow supplies the matching base path and canonical site URL.

## Adding and publishing a story

Add a reviewed story object to `content/stories.json` with:

- A unique lowercase `slug`
- `title`, `description`, `published`, `image`, and `imageAlt`
- `sections`, each with a heading and researched paragraphs
- `sources`, with descriptive titles and direct URLs
- `status: "draft"` while it is being edited, or `status: "scheduled"` with an ISO `publishAt` timestamp for the publishing queue

Place its final illustration in `public/images/`. A build automatically creates a permanent article page, adds published stories to the random generator, and includes their URLs in the XML sitemap. Drafts and future scheduled stories are excluded from public routes and the sitemap.

## Imported draft archive

The folder `content/drafts/` contains 30 separate JSON essay records numbered `001`–`030`, imported from the two Boring History PDF installments. Each essay is stored in its own file so it can be edited, reviewed, or promoted independently. The folder is not read by the website build and is kept separate from `content/stories.json`, so this import cannot change the live random-reading pool by accident.

All 30 records are marked `status: "draft"` and `published: null`. Article text, section headings, source lists, illustration briefs, and import notes are retained. A few subjects overlap with another imported essay or an existing published story; those entries carry editorial review notes. Review each essay and its source URLs, prepare its final illustration, and only then move an approved record into `content/stories.json` for scheduled or direct publication.

The shared `images/history-engraving.svg` is a temporary placeholder for the imported drafts, not a final article illustration.

## Publishing workflow

Every push to `main` triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`. The workflow builds the static site, runs output checks, and deploys to GitHub Pages.

One-time setup: in GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.

A separate weekly workflow checks scheduled stories every Sunday at 04:30 UTC (10:00 India time). Due stories are marked published, committed, built, and deployed. This automation publishes content already written and reviewed; it does not generate or research new articles.

## Editorial standard

Stories should be researched, original, readable historical essays, not automatically generated filler. Keep claims proportionate to the evidence, include references at the end, distinguish documented facts from interpretation, and acknowledge uncertainty where relevant. Review each article and source before publication.

## Production hosting plan

GitHub Pages is the temporary development preview, not the planned long-term host for an ad-supported site. When the site is ready for monetisation, the plan is to use **GoDaddy Linux Web Hosting with cPanel** and connect the chosen domain there.

The static build output in `dist/` will be uploaded to the primary domain's `public_html` directory. The production build will use `BASE_PATH=""` and `SITE_URL` set to the final owned domain. The deployment can later be automated over SSH/SFTP using GitHub Actions secrets; hosting credentials must never be committed to this repository or shared in source files. No GoDaddy hosting or domain has been configured yet.