import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const STORIES_FILE = path.join(ROOT, "content", "stories.json");
const IS_CLOUDFLARE_PAGES = process.env.CF_PAGES === "1";
const BASE_PATH = (process.env.BASE_PATH !== undefined ? process.env.BASE_PATH : (process.env.NETLIFY === "true" || IS_CLOUDFLARE_PAGES ? "" : "/boring-history")).replace(/\/+$/, "");
const DEFAULT_SITE_URL = IS_CLOUDFLARE_PAGES ? "https://boringhistory.pages.dev" : (process.env.URL || "https://yogeshchavaann.github.io");
const SITE_URL = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
const ASSET_VERSION = (process.env.GITHUB_SHA || process.env.CF_PAGES_COMMIT_SHA || "dev").slice(0, 12);
const TODAY = new Date().toISOString().slice(0, 10);

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function safeSlug(value) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function writeFile(relativePath, content) {
  const destination = path.join(DIST, relativePath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content, "utf8");
}

function sitePath(relativePath = "") {
  const clean = relativePath.replace(/^\/+/, "");
  return (BASE_PATH || "") + (clean ? "/" + clean : "/");
}

function assetPath(relativePath) {
  return sitePath(relativePath) + "?v=" + ASSET_VERSION;
}

function jsonForInlineScript(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

function commonHead({ title, description, canonical, image, noindex = false }) {
  const canonicalUrl = SITE_URL + sitePath(canonical);
  const imageTag = image
    ? '<meta property="og:image" content="' + escapeHtml(SITE_URL + sitePath(image)) + '">'
    : "";
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="theme-color" content="#F5F1E8">',
    '<title>' + escapeHtml(title) + '</title>',
    '<meta name="description" content="' + escapeHtml(description) + '">',
    '<link rel="canonical" href="' + escapeHtml(canonicalUrl) + '">',
    noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large">',
    '<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="Boring History">',
    '<meta property="og:title" content="' + escapeHtml(title) + '">',
    '<meta property="og:description" content="' + escapeHtml(description) + '">',
    '<meta property="og:url" content="' + escapeHtml(canonicalUrl) + '">',
    imageTag,
    '<meta name="twitter:card" content="' + (image ? "summary_large_image" : "summary") + '">',
    '<link rel="icon" type="image/svg+xml" href="' + sitePath("images/favicon.svg") + '">',
    '<link rel="stylesheet" href="' + assetPath("assets/site.css") + '">',
    '</head>'
  ].join("\n");
}

function footer() {
  return [
    '<footer class="site-footer">',
    '<span>There is, of course, more history.</span>',
    '<nav aria-label="Site information">',
    '<a href="' + sitePath("about/") + '">About</a>',
    '<a href="' + sitePath("privacy/") + '">Privacy</a>',
    '<a href="' + sitePath("editorial/") + '">Editorial</a>',
    '<a href="' + sitePath("contact/") + '">Contact</a>',
    '</nav>',
    '</footer>'
  ].join("\n");
}

function configScript(stories, currentSlug) {
  const index = stories.map((story) => ({
    slug: story.slug,
    url: sitePath("history/" + story.slug + "/"),
    title: story.title
  }));
  return '<script>window.BH_BASE_PATH=' + jsonForInlineScript(BASE_PATH) +
    ';window.BH_STORIES=' + jsonForInlineScript(index) +
    ';window.BH_CURRENT_SLUG=' + jsonForInlineScript(currentSlug || "") + ';</script>' +
    '<script src="' + assetPath("assets/site.js") + '" defer></script>';
}

function articleHtml(story, stories) {
  const title = story.title + " — Boring History";
  const description = story.description;
  const canonical = "/history/" + story.slug + "/";
  const storyImage = story.image === "images/history-engraving.svg" ? "images/" + story.slug + ".svg" : story.image;
  const imageUrl = sitePath(storyImage);
  const sections = story.sections.map((section) => {
    const paragraphs = section.paragraphs.map((paragraph) => '<p>' + escapeHtml(paragraph) + '</p>').join("\n");
    return '<section class="story-section"><h2>' + escapeHtml(section.heading) + '</h2>' + paragraphs + '</section>';
  }).join("\n");

  const sources = story.sources.map((source, index) =>
    '<li><a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' +
    escapeHtml(source.title) + '</a></li>'
  ).join("\n");

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": story.title,
    "description": story.description,
    "datePublished": story.published,
    "dateModified": story.modified || story.published,
    "mainEntityOfPage": SITE_URL + sitePath(canonical),
    "image": SITE_URL + sitePath(story.image),
    "publisher": { "@type": "Organization", "name": "Boring History" }
  };

  return [
    commonHead({ title, description, canonical, image: storyImage }),
    '<body>',
    '<header class="masthead"><div class="masthead-inner"><a class="brand" href="' + sitePath("") + '" aria-label="RandomBoringHistory — surprise me"><span class="brandmark">R</span><span>Random<span class="brandlight">BoringHistory</span></span></a><nav aria-label="Primary navigation"><a href="' + sitePath("about/") + '">About</a><a href="' + sitePath("editorial/") + '">Editorial</a><a href="' + sitePath("contact/") + '">Contact</a><a class="coffee-link" href="https://buymeacoffee.com/yogeshchavan" target="_blank" rel="noopener noreferrer" aria-label="Buy me a coffee">☕ Buy me a coffee</a></nav></div></header>',
    '<div class="page-frame">',
    '<main class="reading-column">',
    '<figure class="hero-figure">',
    '<img class="hero-image" src="' + imageUrl + '" alt="' + escapeHtml(story.imageAlt) + '" width="760" height="340" fetchpriority="high">',
    '</figure>',
    '<div class="generator-wrap"><a class="generate-button" href="' + sitePath("history/" + stories[(stories.findIndex((item) => item.slug === story.slug) + 1) % stories.length].slug + "/") + '" data-generate><svg class="shuffle-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m16 3 5 0 0 5M4 20 21 3M16 21h5v-5M15 15l6 6M4 4l5 5m2 2 2 2"/></svg><span>Shuffle</span></a></div>',
    '<article>',
    '<h1 class="article-title">' + escapeHtml(story.title) + '</h1>',
    '<p class="dek">' + escapeHtml(story.description) + '</p>',
    '<div class="article-meta">' + escapeHtml(story.published) + ' <span aria-hidden="true">·</span> ' + escapeHtml(story.readingTime || "A slow read") + '</div>',
    '<div class="story-body">' + sections + '</div>',
    '<section class="references"><h2>Sources, consulted</h2><ol>' + sources + '</ol></section>',
    '</article>',
    '<div class="generator-wrap generator-wrap-bottom"><a class="generate-button" href="' + sitePath("history/" + stories[(stories.findIndex((item) => item.slug === story.slug) + 1) % stories.length].slug + "/") + '" data-generate>Next Boring History</a></div>',
    '</main>',
    footer(),
    '</div>',
    '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, "\\u003c") + '</script>',
    configScript(stories, story.slug),
    '</body>',
    '</html>'
  ].join("\n");
}

function simplePage({ title, description, slug, body }) {
  const canonical = slug ? "/" + slug + "/" : "/";
  return [
    commonHead({ title: title + " — Boring History", description, canonical, noindex: false }),
    '<body>',
    '<header class="masthead"><div class="masthead-inner"><a class="brand" href="' + sitePath("") + '"><span class="brandmark">R</span><span>Random<span class="brandlight">BoringHistory</span></span></a><nav aria-label="Primary navigation"><a href="' + sitePath("about/") + '">About</a><a href="' + sitePath("editorial/") + '">Editorial</a><a href="' + sitePath("contact/") + '">Contact</a><a class="coffee-link" href="https://buymeacoffee.com/yogeshchavan" target="_blank" rel="noopener noreferrer" aria-label="Buy me a coffee">☕ Buy me a coffee</a></nav></div></header>',
    '<div class="page-frame">',
    '<main class="reading-column simple-page"><h1 class="article-title">' + escapeHtml(title) + '</h1>',
    body,
    '<p class="return-line"><a href="' + sitePath("") + '">Return to an entirely different piece of history.</a></p>',
    '</main>',
    footer(),
    '</div>',
    configScript([], ""),
    '</body></html>'
  ].join("\n");
}

const LIVE_ARCHIVE_FILE = path.join(ROOT, "content", "live-archive.json");
const BASE_STORIES = JSON.parse(fs.readFileSync(STORIES_FILE, "utf8"));
const archiveManifest = JSON.parse(fs.readFileSync(LIVE_ARCHIVE_FILE, "utf8"));
if (
  typeof archiveManifest.publishedOn !== "string" ||
  archiveManifest.publishedOn.length !== 10 ||
  Number.isNaN(Date.parse(archiveManifest.publishedOn)) ||
  !Array.isArray(archiveManifest.files) ||
  archiveManifest.files.length !== 30
) {
  throw new Error("The live archive manifest is invalid.");
}
const archivedStories = archiveManifest.files.map((relativePath) => {
  const archivePrefix = "content/drafts/";
  const filename = relativePath.startsWith(archivePrefix) ? relativePath.slice(archivePrefix.length) : "";
  if (!/^[0-9]{3}-[a-z0-9-]+[.]json$/.test(filename)) {
    throw new Error("Invalid live archive path: " + relativePath);
  }
  const storyPath = path.join(ROOT, relativePath);
  if (!fs.existsSync(storyPath)) {
    throw new Error("Missing live archive story: " + relativePath);
  }
  const story = JSON.parse(fs.readFileSync(storyPath, "utf8"));
  return { ...story, status: "published", published: story.published || archiveManifest.publishedOn };
});
const allStories = [...BASE_STORIES, ...archivedStories];
if (!Array.isArray(BASE_STORIES) || BASE_STORIES.length < 2) {
  throw new Error("Add at least two stories before building the random generator.");
}
const stories = allStories.filter((story) =>
  !["scheduled", "draft", "archived"].includes(story.status || "published")
);
if (stories.length < 2) {
  throw new Error("At least two stories must be published before building the random generator.");
}
const seen = new Set();
for (const story of allStories) {
  if (!story.slug || !safeSlug(story.slug) || seen.has(story.slug)) {
    throw new Error("Every story needs a unique lowercase hyphenated slug.");
  }
  if (!story.title || !story.description || !Array.isArray(story.sections) || !story.sources?.length) {
    throw new Error("Story is missing required editorial fields: " + story.slug);
  }
  if (story.status === "scheduled" && (!story.publishAt || Number.isNaN(Date.parse(story.publishAt)))) {
    throw new Error("Scheduled story needs a valid publishAt timestamp: " + story.slug);
  }
  seen.add(story.slug);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(path.join(ROOT, "public"), DIST, { recursive: true });
fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "src", "site.css"), path.join(DIST, "assets", "site.css"));
fs.copyFileSync(path.join(ROOT, "src", "site.js"), path.join(DIST, "assets", "site.js"));
writeFile("assets/stories.json", JSON.stringify(stories.map((story) => ({
  slug: story.slug,
  title: story.title,
  url: sitePath("history/" + story.slug + "/")
})), null, 2));

for (const story of stories) {
  writeFile("history/" + story.slug + "/index.html", articleHtml(story, stories));
}

const firstStoryUrl = sitePath("history/" + stories[0].slug + "/");
const rootHtml = [
  commonHead({
    title: "Boring History — The Past, Without the Excitement",
    description: "One unexpectedly long, deliberately ordinary history at a time.",
    canonical: "/",
    noindex: true
  }),
  '<body class="random-entry">',
  '<main class="entry-message"><p class="entry-mark"><span class="brandmark">B</span> BORING HISTORY.</p><p>Finding something suitably uneventful…</p>',
  '<noscript><p><a href="' + firstStoryUrl + '">Read a random piece of boring history</a></p></noscript></main>',
  configScript(stories, ""),
  '</body></html>'
].join("\n");
writeFile("index.html", rootHtml);

const notFoundHtml = [
  commonHead({
    title: "404 — Page not found | RandomBoringHistory",
    description: "This page could not be found. Choose a random history instead.",
    canonical: "/404.html",
    noindex: true
  }),
  '<body>',
  '<main class="entry-message">',
  '<p class="entry-mark"><span class="brandmark">R</span> RANDOMBORINGHISTORY</p>',
  '<h1 class="article-title">This page has wandered off.</h1>',
  '<p>There are plenty of other quiet corners of history to explore.</p>',
  '<a class="generate-button" href="' + firstStoryUrl + '">Read a random history</a>',
  '</main>',
  '</body>',
  '</html>'
].join("\n");
writeFile("404.html", notFoundHtml);

const aboutBody = '<p>Boring History is a small corner of the internet devoted to the ordinary details of the past: everyday objects, routines, materials, habits and administrative arrangements that rarely receive dramatic treatment.</p><p>There are no topic menus and no list of recommendations. Open the site and it will choose one story for you. When you finish, or simply feel like changing the subject, generate another.</p><p>We aim to publish careful, readable accounts supported by references. History is rarely as tidy as a short summary makes it seem, so uncertainty and disagreement should be acknowledged where they matter.</p><p>Stories are prepared before publication and are not generated live in response to a visit. Our small publishing queue releases reviewed articles on a schedule.</p>';
const hostingDisclosure = IS_CLOUDFLARE_PAGES
  ? "<p>The primary site is hosted using Cloudflare Pages. Cloudflare may process technical information, such as request data and server logs, to deliver and secure the service. Please consult Cloudflare's privacy policy for details about its processing.</p>"
  : "<p>The development preview is hosted using GitHub Pages. GitHub may process technical information, such as request data and server logs, to deliver and secure the service. Please consult GitHub's privacy statement for details about its processing.</p>";
const privacyBody = "<p>This site does not require accounts, forms or personal information to read its articles. It does not currently use advertising cookies or third-party analytics.</p><p>The site's typography uses DM Sans and Space Grotesk through Google Fonts. Your browser may contact Google's font servers to retrieve these fonts; system sans-serif fonts are used as a fallback if they are unavailable. Please consult Google's privacy information for details about its processing.</p><p>The Shuffle button uses browser session storage to remember a small number of recently viewed article slugs during the current tab session. This helps avoid showing the same story repeatedly. The list stays in your browser and is cleared when the tab session ends; it is not sent to the site.</p>" + hostingDisclosure + "<p><strong>Advertising and cookies.</strong> Advertising is not currently being served on this site. We plan to use Google AdSense. If ads are enabled, Google and other third-party vendors may use cookies or similar technologies to serve, measure and personalise advertising. These technologies may use information about a visitor’s previous visits to this site or other websites. Learn more about <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">how Google uses information from sites or apps that use its services</a>. Visitors can manage or opt out of personalised advertising through <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">YourAdChoices</a>. If additional advertising vendors or ad networks are enabled, this policy will identify them and link to their privacy and opt-out information. Where required, an appropriate consent message will be provided before relevant advertising technologies are used.</p><p>For privacy questions, use the contact route below.</p>";
const contactBody = '<p>Found an error, have a correction, or want to point us toward a useful historical source? We welcome careful corrections and relevant references.</p><p>The project currently accepts contact through its <a href="https://github.com/yogeshchavaann/boring-history/issues" target="_blank" rel="noopener noreferrer">public GitHub issue tracker</a>.</p><p>Please include the article title and the source that supports your correction.</p>';

writeFile("about/index.html", simplePage({
  title: "About this uneventful website",
  description: "What Boring History is and how its random reading experience works.",
  slug: "about",
  body: aboutBody
}));
writeFile("privacy/index.html", simplePage({
  title: "Privacy",
  description: "The Boring History privacy information.",
  slug: "privacy",
  body: privacyBody
}));
const editorialBody = "<p>Boring History is interested in ordinary subjects, not in making ordinary evidence sound more certain than it is.</p><p>Articles are drafted from sources that readers can check. We prefer museum collections, national archives, academic publications, primary documents and reputable historical institutions. Source links are listed at the end of each story.</p><p>Dates and origins are described cautiously when the surviving evidence is incomplete or when institutions give different accounts. A patent date, a first commercial sale and widespread adoption are not necessarily the same event.</p><p>We aim to distinguish documented facts from interpretation, avoid invented quotations, and acknowledge limits in the historical record. A source list does not mean every source agrees on every detail; readers should consult the linked material for context.</p><p>Articles are prepared and checked before they enter the scheduled publishing queue. The site does not generate a new historical essay live for each visitor.</p><p>Corrections are welcome. Please include the article title, the claim in question and a reliable source that supports the correction.</p>";
writeFile("editorial/index.html", simplePage({
  title: "How we research these histories",
  description: "The sourcing and correction principles behind Boring History articles.",
  slug: "editorial",
  body: editorialBody
}));
writeFile("contact/index.html", simplePage({
  title: "Contact and corrections",
  description: "How to send a correction or suggest a historical source.",
  slug: "contact",
  body: contactBody
}));

const urls = [
  { loc: SITE_URL + sitePath(""), lastmod: TODAY },
  { loc: SITE_URL + sitePath("about/"), lastmod: TODAY },
  { loc: SITE_URL + sitePath("privacy/"), lastmod: TODAY },
  { loc: SITE_URL + sitePath("editorial/"), lastmod: TODAY },
  { loc: SITE_URL + sitePath("contact/"), lastmod: TODAY },
  ...stories.map((story) => ({
    loc: SITE_URL + sitePath("history/" + story.slug + "/"),
    lastmod: story.modified || story.published || TODAY
  }))
];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((item) => '  <url><loc>' + escapeHtml(item.loc) + '</loc><lastmod>' +
    escapeHtml(item.lastmod) + '</lastmod></url>').join("\n") +
  '\n</urlset>';
writeFile("sitemap.xml", sitemap);
writeFile("robots.txt", "User-agent: *\nAllow: /\nSitemap: " + SITE_URL + sitePath("sitemap.xml") + "\n");

console.log("Included " + archivedStories.length + " activated archive articles.");
console.log("Built " + stories.length + " history pages into " + DIST);
