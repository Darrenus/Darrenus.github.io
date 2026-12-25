// Normalize a reviewed batch of public X Articles. Only a small subset of
// visible editorial markup is allowed through. Never import HTML or scripts.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const index = new URL("../content/thoughts.json", import.meta.url);
const directory = new URL("../content/x-articles/", import.meta.url);
const read = path => JSON.parse(readFileSync(path, "utf8"));
const encode = obj => JSON.stringify(obj, null, 2) + "\n";
const compact = text => text.replace(/\s+/gu, "");
const plain = spans => spans.map(span => span.text).join("");

function inline(nodes, format = {}) {
  const spans = [];
  for (const node of nodes) {
    if (typeof node === "string") {
      if (node) spans.push({ text: node, ...format });
      continue;
    }
    if (node.tag === "BR") {
      spans.push({ text: "\n" });
      continue;
    }
    const next = { ...format };
    if (node.tag === "A") {
      const url = new URL(node.href);
      assert.ok(url.protocol === "https:" && !url.username && !url.password, "Review unsafe link");
      next.href = url.href;
    } else if (["STRONG", "B"].includes(node.tag)) next.bold = true;
    else if (["EM", "I"].includes(node.tag)) next.italic = true;
    else assert.equal(node.tag, "SPAN", "Unrecognized inline formatting. Review the original.");
    spans.push(...inline(node.children, next));
  }
  return spans;
}

function normalize(block) {
  const { tag, children } = block;
  if (tag === "OL" || tag === "UL") {
    const items = children.filter(n => typeof n !== "string" || n.trim()).map(li => {
      assert.equal(li.tag, "LI");
      const item = inline(li.children);
      assert.ok(plain(item).trim());
      return item;
    });
    assert.ok(items.length);
    if (tag === "UL") return [{ type: "list", items }];
    const start = Number(block.start ?? 1);
    assert.ok(Number.isSafeInteger(start) && start > 0);
    return [{ type: "list", ordered: true, start, items }];
  }
  assert.ok(["P", "H2", "H3", "BLOCKQUOTE"].includes(tag), "Review unsupported article block: " + tag);
  const content = inline(children);
  if (tag === "H2" || tag === "H3") return [{ type: "heading", level: Number(tag[1]), content }];
  if (tag === "BLOCKQUOTE") return [{ type: "quote", content }];
  // X sometimes places the whole essay in one paragraph with double breaks.
  const parts = [[]];
  for (const span of content) {
    for (const piece of span.text.split(/(\n)/)) {
      if (!piece) continue;
      const current = parts.at(-1);
      if (piece === "\n" && current.at(-1)?.text === "\n") {
        current.pop();
        parts.push([]);
      } else current.push({ ...span, text: piece });
    }
  }
  return parts.filter(part => plain(part).trim()).map(content => ({ type: "paragraph", content }));
}

export function convert(raw, handle, previous) {
  const match = /^\/([A-Za-z0-9_]+)\/status\/(\d{15,20})$/.exec(raw.href);
  assert.ok(match && match[1] === handle && raw.byline === true, "Wrong or unverified author");
  const id = match[2];
  assert.ok(["zh-CN", "en"].includes(raw.language));
  assert.ok(raw.title?.trim() && raw.date?.trim() && raw.bodyText?.trim());
  assert.doesNotMatch(JSON.stringify(raw), /\[MaxDepth\]/);
  const time = Date.parse(raw.published);
  // Compare the displayed date/time with the X post ID, including near midnight.
  const created = Number((BigInt(id) >> 22n) + 1288834974657n);
  assert.ok(Math.abs(created - time) < 60000 && time <= Date.now(), "Check X publication time");
  const publishedAt = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Singapore" }).format(time);
  const blocks = raw.blocks.flatMap(normalize);
  const body = blocks.map(b => b.type === "list" ? b.items.map(plain).join("") : plain(b.content)).join("");
  assert.ok(blocks.length && compact(body) === compact(raw.bodyText), "Article text was truncated or altered");
  const { excerpt, titleEn, excerptEn } = { ...previous, ...raw };
  for (const value of [excerpt, titleEn, excerptEn]) assert.ok(typeof value === "string" && value.trim(), "Missing listing copy");
  return { post: { id, publishedAt, language: raw.language, title: raw.title, titleEn, excerpt, excerptEn }, blocks };
}

function importBatch(path, write) {
  const { xHandle, xPosts } = read(index);
  const posts = new Map(xPosts.map(post => [post.id, post]));
  const pending = new Map();
  const input = read(path);
  assert.ok(Array.isArray(input) && input.length);
  for (const raw of input) {
    const previous = posts.get(raw.href.split("/").at(-1));
    const { post, blocks } = convert(raw, xHandle, previous);
    const file = new URL(post.id + ".json", directory);
    if (existsSync(file)) {
      assert.deepEqual(read(file), blocks, "Existing article differs. Review changes before replacing.");
      assert.equal(previous?.title, post.title);
      continue;
    }
    assert.ok(!pending.has(post.id), "Duplicate post ID");
    assert.ok(![...posts.values()].some(p => p.id !== post.id && p.title === post.title), "Review duplicate title");
    posts.set(post.id, post);
    pending.set(post.id, { file, blocks });
    console.log(post.id, post.publishedAt, post.title, blocks.length, "blocks");
  }
  if (!pending.size || !write) return console.log(pending.size, "new articles. No files written.");
  const sorted = [...posts.values()].sort((a,b) => b.publishedAt.localeCompare(a.publishedAt) || b.id.localeCompare(a.id));
  mkdirSync(directory, { recursive: true });
  for (const { file, blocks } of pending.values()) writeFileSync(file, encode(blocks), { flag: "wx" });
  const temporary = new URL("thoughts.json.tmp", index);
  writeFileSync(temporary, encode({ xHandle, xPosts: sorted }), { flag: "wx" });
  renameSync(temporary, index);
  console.log("Imported", pending.size, "articles.");
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , path, option] = process.argv;
  if (!path || (option && option !== "--write")) throw Error("Usage: node scripts/import-x-articles.mjs batch.json [--write]");
  importBatch(path, option === "--write");
}
