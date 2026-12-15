import recordsEn from "../../content/blog.en.json";
import { isEnglish, formatDate } from "../i18n";
import records from "../../content/blog.json";
import standalonePages from "../../content/blog-pages.json";
import { xHandle, xPosts } from "../../content/thoughts.json";

export interface BlogSpan {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
}
export type BlogBlock =
  | { type: "paragraph"; content: BlogSpan[] }
  | { type: "heading"; level: 2 | 3; content: BlogSpan[] }
  | { type: "list"; items: BlogSpan[][] }
  | { type: "table"; rows: BlogSpan[][][] }
  | { type: "figure"; src: string; width: number; height: number; alt: string; caption: string };
export interface BlogPost {
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  publishedAt: string;
  blocks: BlogBlock[];
}
export const BLOG_POSTS = [...(isEnglish ? recordsEn : records) as BlogPost[]].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

interface BlogEntry {
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  source: "site" | "x";
}

// A post on X needs no local article, page route or translated copy.
interface XPost {
  id: string;
  publishedAt: string;
  title: string;
  excerpt: string;
  titleEn?: string;
  excerptEn?: string;
}

function xEntry(post: XPost): BlogEntry {
  return {
    slug: "x-" + post.id,
    href: "https://x.com/" + xHandle + "/status/" + post.id,
    title: (isEnglish && post.titleEn) || post.title,
    excerpt: (isEnglish && post.excerptEn) || post.excerpt,
    category: isEnglish ? "Essay" : "长文",
    publishedAt: post.publishedAt,
    source: "x",
  };
}

export const BLOG_ENTRIES = [
  ...BLOG_POSTS.map((post): BlogEntry => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.subtitle ?? "",
    href: `/blog/${post.slug}`,
    publishedAt: post.publishedAt,
    category: post.category,
    source: "site",
  })),
  // Standalone HTML is served verbatim from public/, outside the article renderer.
  ...standalonePages.map((page): BlogEntry => ({
    slug: page.slug,
    href: page.href,
    title: isEnglish ? page.titleEn : page.title,
    excerpt: isEnglish ? page.excerptEn : page.excerpt,
    category: isEnglish ? page.categoryEn : page.category,
    publishedAt: page.publishedAt,
    source: "site",
  })),
  ...xPosts.map(xEntry),
].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

// Promote the newest selected X essay. Older selections stay in the timeline.
export const FEATURED_POST = BLOG_ENTRIES.find(entry => entry.source === "x") ?? BLOG_ENTRIES[0];

function groupByMonth(entries: BlogEntry[]) {
  const months = new Map<string, BlogEntry[]>();
  for (const post of entries) {
    const month = post.publishedAt.slice(0, 7);
    const group = months.get(month);
    if (group) group.push(post);
    else months.set(month, [post]);
  }
  return Array.from(months);
}

export const TIMELINE = groupByMonth(BLOG_ENTRIES.filter(entry => entry !== FEATURED_POST));

export function blogDate(date: string): string {
  if (isEnglish) return formatDate(date);
  const [year, month, day] = date.split("-");
  return `${year}年${Number(month)}月${Number(day)}日`;
}
