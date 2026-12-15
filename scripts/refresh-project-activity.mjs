import { readFileSync, writeFileSync } from "node:fs";

const catalog = new URL("../content/projects.json", import.meta.url);
const snapshot = new URL("../content/project-activity.json", import.meta.url);
const projects = JSON.parse(readFileSync(catalog, "utf8"));
const activity = JSON.parse(readFileSync(snapshot, "utf8"));

// Only consult public repositories already linked in the portfolio. A failed
// request keeps the checked-in timestamp and never blocks the Pages build.
for (const project of projects) {
  const link = project.links.find(item => item.kind === "repository" && item.status === "active");
  const repo = link?.url?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/?$/)?.[1];
  if (!repo) continue;
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=1`, {
      headers: { "User-Agent": "rong.bio-projects" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    const [head] = await response.json();
    const date = head?.commit?.committer?.date;
    if (!Number.isFinite(Date.parse(date))) throw new Error("No commit date");
    activity[project.id] = date;
    console.log(repo, date);
  } catch (error) {
    console.warn(`${repo}: ${error.message}. Keeping the recorded date.`);
  }
}

writeFileSync(snapshot, JSON.stringify(activity, null, 2) + "\n");
