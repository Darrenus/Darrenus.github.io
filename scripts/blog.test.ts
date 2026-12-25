import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { BLOG_POSTS, BLOG_ENTRIES, FEATURED_POST, TIMELINE, blogDate, xArticle, type BlogSpan } from "../src/content/blog";
import standalonePages from "../content/blog-pages.json";
import { xHandle, xPosts } from "../content/thoughts.json";
import { localizedHref } from "../src/i18n";
import { parseRoute } from "../src/routes";

assert.equal(new Set(BLOG_POSTS.map(post => post.slug)).size, BLOG_POSTS.length);
assert.match(xHandle, /^[a-zA-Z0-9_]{1,15}$/);
const imported = xPosts.map(post => {
  assert.match(post.id, /^\d+$/);
  assert.equal(new Date(post.publishedAt).toISOString().slice(0, 10), post.publishedAt);
  const slug = "x-" + post.id;
  const href = "/blog/" + slug + "/";
  assert.ok(BLOG_ENTRIES.some(entry => entry.source === "x" && entry.href === href));
  assert.equal(localizedHref(href, "en"), "/en" + href);
  const body = readFileSync(new URL("../content/x-articles/" + post.id + ".json", import.meta.url), "utf8");
  assert.doesNotMatch(body, /\[MaxDepth\]/);
  const article = xArticle(slug, JSON.parse(body));
  assert.ok(article && article.originalLanguage === post.language);
  return article;
});
assert.equal(new Set(xPosts.map(post => post.id)).size, xPosts.length);
assert.equal(new Set(BLOG_ENTRIES.map(post => post.href)).size, BLOG_ENTRIES.length);
assert.equal(FEATURED_POST.source, xPosts.length ? "x" : "site");
const chronological = TIMELINE.flatMap(([month, entries]) => {
  assert.ok(entries.every(post => post.publishedAt.startsWith(month + "-")));
  return entries;
});
assert.deepEqual(chronological, BLOG_ENTRIES);
assert.deepEqual(chronological.map(post => post.publishedAt), chronological.map(post => post.publishedAt).sort().reverse());
assert.deepEqual(parseRoute("/blog/"), { kind: "blog" });
assert.deepEqual(parseRoute("/blog/not_a_slug"), { kind: "not-found" });
for (const post of [...BLOG_POSTS, ...imported]) {
  assert.match(post.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.deepEqual(parseRoute(`/blog/${post.slug}/`), { kind: "blog-post", slug: post.slug });
  assert.ok(post.title && post.category && post.blocks.length);
  assert.match(post.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
  const verifySpans = (spans: BlogSpan[]) => {
    assert.ok(spans.length);
    for (const span of spans) if (span.href) assert.match(span.href, /^https:\/\//);
  };
  for (const block of post.blocks) {
    if (block.type === "figure") {
      assert.ok(block.alt && block.caption);
      assert.ok(block.src.startsWith(`/blog/${post.slug}/`));
      const png = readFileSync(new URL(`../public${block.src}`, import.meta.url));
      assert.equal(png.readUInt32BE(16), block.width);
      assert.equal(png.readUInt32BE(20), block.height);
    } else if (block.type === "table") {
      assert.ok(block.rows.length > 1);
      for (const row of block.rows) assert.equal(row.length, block.rows[0].length);
    } else if (block.type === "list") {
      block.items.forEach(verifySpans);
    } else verifySpans(block.content);
  }
}
const firstPost = BLOG_POSTS.find(post => post.slug === "ai-starts-working")!;
assert.equal(firstPost.category, "阅读思考");
assert.equal(blogDate(firstPost.publishedAt), "2026年9月28日");
assert.equal(firstPost.blocks.filter(block => block.type === "figure").length, 9);
assert.equal(firstPost.blocks.filter(block => block.type === "table").length, 1);
assert.equal(firstPost.blocks.filter(block => block.type === "heading" && block.level === 2).length, 5);
assert.ok(!("summary" in firstPost));
for (const page of standalonePages) {
  assert.match(page.href, /^\/blog\/[a-z0-9-]+\.html$/);
  const original = readFileSync(new URL(`../public${page.href}`, import.meta.url));
  assert.doesNotMatch(original.toString("utf8"), /按你的要求|按您的要求/);
  assert.equal(createHash("sha256").update(original).digest("hex"), page.sha256, "Standalone article differs from its reviewed version");
  assert.equal(BLOG_ENTRIES.find(entry => entry.slug === page.slug)?.href, page.href);
  assert.equal(localizedHref(page.href, "en"), page.href, "Both languages link directly to the original HTML");
}
console.log("Blog routes, publication date, original figure dimensions and document structure passed");
