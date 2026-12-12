# Boring History

An intentionally plain, randomised history-reading website. Visitors are shown one long-form article at a time; the only primary action is **Generate Another Boring History**.

## Stack
- Static HTML, CSS and vanilla JavaScript
- Node.js built-in modules only (no framework or runtime dependencies)
- Markdown-like structured story data in `content/stories.json`
- GitHub Actions builds and deploys to GitHub Pages

## Local build
Requires Node.js 20 or later.

```bash
npm run build
```

The generated website is written to `dist/`.

For a local preview, serve the `dist` folder with any static file server. The production build uses the GitHub Pages project path by default; the workflow supplies the correct base path and canonical site URL.

## Adding a story
Add a new object to `content/stories.json` with:
- a unique lowercase `slug`
- `title`, `description`, `published`, `image`, and `imageAlt`
- `sections`, each with a heading and researched paragraphs
- `sources`, with descriptive titles and direct URLs

Place its illustration in `public/images/`. A new build automatically creates its permanent page, adds it to the random generator, and includes it in the XML sitemap.

## Publishing
Every push to `main` triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`. The workflow builds the static site and deploys the output to GitHub Pages.

One-time setup: in GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.

## Editorial standard
Stories are intended to be researched, original, readable historical essays, not automatically generated filler. Keep claims proportionate to the sources, include references at the end, and review an article before committing it.


## Scheduled publishing queue
- Put reviewed stories in \`content/stories.json\` with \`status: "scheduled"\` and an ISO \`publishAt\` timestamp.
- A weekly GitHub Actions run checks the queue every Sunday at 04:30 UTC (10:00 India time).
- Due stories are marked published, committed, built and deployed automatically.
- The build excludes drafts and future scheduled articles from public routes and the sitemap.
- This automation publishes content already written and reviewed; it does not invent or research history on a schedule.


## Production hosting
The repository is prepared for Netlify:
- Import this public GitHub repository in Netlify.
- The \`netlify.toml\` file sets the build command and publish directory.
- Netlify automatically supplies the production \`URL\` and \`NETLIFY\` environment variables; the build script uses these to generate root-relative URLs on the Netlify domain.
- The current GitHub Pages deployment is a development preview, not the preferred long-term host for an ad-supported site.

Netlify Free allows commercial projects, but the current plan has a 300-credit monthly cap and pauses sites at the limit. Monitor bandwidth, deploys and requests before the site begins receiving substantial traffic.
