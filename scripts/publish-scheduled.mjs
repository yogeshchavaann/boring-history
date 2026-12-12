import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "content", "stories.json");
const stories = JSON.parse(fs.readFileSync(file, "utf8"));
const now = Date.now();
let released = 0;

for (const story of stories) {
  if (story.status === "scheduled" && Date.parse(story.publishAt) <= now) {
    story.status = "published";
    story.modified = new Date(now).toISOString().slice(0, 10);
    released += 1;
    console.log("Publishing: " + story.title);
  }
}

if (released) {
  fs.writeFileSync(file, JSON.stringify(stories, null, 2) + "\n", "utf8");
}
console.log(released ? "Released " + released + " scheduled article(s)." : "No scheduled articles are due.");
