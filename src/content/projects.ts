import zh from "../../content/projects.json";
import en from "../../content/projects.en.json";
import activity from "../../content/project-activity.json";
import { isEnglish } from "../i18n";
import type { ProjectEntry } from "./types";

const lastCommit: Partial<Record<string, string>> = activity;
const catalog = (isEnglish ? en : zh) as ProjectEntry[];

function projectDate(project: ProjectEntry) {
  const { start, end } = project.period;
  const period = /^\d{4}/.test(end) ? end : start;
  return lastCommit[project.id] ?? period.replace(".", "-");
}

// The full list follows the default branch's latest commit, or the project
// period for work without a public repository. Never reorder the résumé.
export const PROJECTS = [...catalog].sort((a, b) => projectDate(b).localeCompare(projectDate(a)));

// Keep the homepage focused on representative work. The stable sort preserves
// recency within each group and keeps every project reachable in the selector.
const highlights = new Set(["tickwitness", "bodycraft-oss", "coding-agent-from-scratch", "lumen"]);
export const HOME_PROJECTS = [...PROJECTS].sort((a, b) =>
  Number(highlights.has(b.id)) - Number(highlights.has(a.id))
);

const localDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Singapore" });
export function projectCommitDate(id: string) {
  const date = lastCommit[id];
  return date && localDate.format(new Date(date));
}
