import recordsEn from "../../content/blog.en.json";
import { isEnglish, formatDate } from "../i18n";
import records from "../../content/blog.json";
import standalonePages from "../../content/blog-pages.json";
import { xPosts } from "../../content/thoughts.json";

export interface BlogSpan {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
}
export type BlogBlock =
  | { type: "paragraph"; content: BlogSpan[] }
  | { type: "heading"; level: 2 | 3; content: BlogSpan[] }
  | { type: "list"; items: BlogSpan[][]; ordered?: boolean; start?: number }
  | { type: "quote"; content: BlogSpan[] }
  | { type: "table"; rows: BlogSpan[][][] }
  | { type: "figure"; src: string; width: number; height: number; alt: string; caption: string };
export interface BlogPost {
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  publishedAt: string;
  blocks: BlogBlock[];
  originalLanguage?: string;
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

type XPost = typeof xPosts[number];

function xEntry(post: XPost): BlogEntry {
  const slug = "x-" + post.id;
  return {
    slug,
    href: `/blog/${slug}/`,
    title: isEnglish ? post.titleEn : post.title,
    excerpt: isEnglish ? post.excerptEn : post.excerpt,
    category: isEnglish ? (post.language === "zh-CN" ? "Essay in Chinese" : "Essay") : (post.language === "en" ? "英文长文" : "长文"),
    publishedAt: post.publishedAt,
    source: "x",
  };
}

// Only the requested article's body is embedded in its HTML entry point.
export function xArticle(slug: string, blocks: BlogBlock[]): BlogPost | undefined {
  const post = xPosts.find(post => slug === "x-" + post.id);
  if (!post || !blocks.length) return;
  const { title, category, publishedAt } = xEntry(post);
  return { slug, title, category, publishedAt, originalLanguage: post.language, blocks };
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
].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.slug.localeCompare(a.slug, "en", { numeric: true }));

// The feature is a shortcut. The monthly archive always includes every article.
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

export const TIMELINE = groupByMonth(BLOG_ENTRIES);

export function blogDate(date: string): string {
  if (isEnglish) return formatDate(date);
  const [year, month, day] = date.split("-");
  return `${year}年${Number(month)}月${Number(day)}日`;
}
