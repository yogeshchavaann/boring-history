import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const baseStories = JSON.parse(fs.readFileSync(path.join(root, "content", "stories.json"), "utf8"));
const archiveManifest = JSON.parse(fs.readFileSync(path.join(root, "content", "live-archive.json"), "utf8"));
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
  const storyPath = path.join(root, relativePath);
  if (!fs.existsSync(storyPath)) {
    throw new Error("Missing live archive story: " + relativePath);
  }
  const story = JSON.parse(fs.readFileSync(storyPath, "utf8"));
  return { ...story, status: "published", published: story.published || archiveManifest.publishedOn };
});
const allStories = [...baseStories, ...archivedStories];
const published = allStories.filter((story) =>
  !["scheduled", "draft", "archived"].includes(story.status || "published")
);

const IS_CLOUDFLARE_PAGES = process.env.CF_PAGES === "1";
const BASE_PATH = (process.env.BASE_PATH !== undefined ? process.env.BASE_PATH : (process.env.NETLIFY === "true" || IS_CLOUDFLARE_PAGES ? "" : "/boring-history")).replace(/\/+$/, "");
const SITE_URL = (process.env.SITE_URL || (IS_CLOUDFLARE_PAGES ? "https://randomboringhistory.pages.dev" : (process.env.URL || "https://yogeshchavaann.github.io"))).replace(/\/+$/, "");

const failures = [];
function check(condition, message) {
  if (!condition) failures.push(message);
}
function read(relative) {
  const file = path.join(dist, relative);
  check(fs.existsSync(file), "Missing generated file: " + relative);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

check(published.length >= 2, "At least two published stories are required.");
read("index.html");
const notFound = read("404.html");
check(notFound.includes('name="robots" content="noindex,follow"'), "404 page should be marked noindex.");
check(notFound.includes("This page has wandered off."), "Missing custom 404 message.");
read("sitemap.xml");
read("robots.txt");
read("about/index.html");
read("privacy/index.html");
read("editorial/index.html");
read("contact/index.html");

const sitemap = read("sitemap.xml");
for (const story of published) {
  const articlePath = "history/" + story.slug + "/index.html";
  const html = read(articlePath);
  check(html.includes("<h1 class=\"article-title\">" + escapeHtml(story.title)), "Missing article H1: " + story.slug);
  const expectedCanonical = SITE_URL + BASE_PATH + "/history/" + story.slug + "/";
  check(html.includes('<link rel="canonical" href="' + escapeHtml(expectedCanonical) + '">'), "Incorrect canonical URL: " + story.slug);
  check(sitemap.includes("<loc>" + escapeHtml(expectedCanonical) + "</loc>"), "Incorrect sitemap URL: " + story.slug);
  check(html.includes('name="description"'), "Missing meta description: " + story.slug);
  check(html.includes('"@type":"Article"'), "Missing Article structured data: " + story.slug);
  check(html.includes("Sources, consulted"), "Missing visible source list: " + story.slug);
  check(html.includes("data-generate"), "Missing random navigation link: " + story.slug);
  check(sitemap.includes("/history/" + story.slug + "/"), "Published story missing from sitemap: " + story.slug);
  const imagePath = path.join(dist, story.image);
  check(fs.existsSync(imagePath), "Missing story illustration: " + story.image);
  for (const source of story.sources) {
    check(/^https:\/\//i.test(source.url), "Source URL must use HTTPS: " + source.title);
  }
}

for (const story of allStories.filter((item) => item.status === "scheduled" || item.status === "draft")) {
  check(!sitemap.includes("/history/" + story.slug + "/"), "Unpublished story leaked into sitemap: " + story.slug);
  check(!fs.existsSync(path.join(dist, "history", story.slug, "index.html")), "Unpublished story generated publicly: " + story.slug);
}

if (failures.length) {
  console.error("Boring History output checks failed:");
  for (const failure of failures) console.error(" - " + failure);
  process.exitCode = 1;
} else {
  console.log("Output checks passed for " + published.length + " published histories and " + (allStories.length - published.length) + " queued/draft stories.");
}
