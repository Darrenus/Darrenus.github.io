import assert from "node:assert/strict";
import { convert } from "./import-x-articles.mjs";

const node = (tag, ...children) => ({ tag, children });
const sample = {
  href: "/Darrenus_rong/status/2135778895916130656", byline: true,
  date: "12:45 AM · Dec 24, 2026", published: "2026-12-24T00:45:00+08:00",
  language: "zh-CN", title: "标题", titleEn: "Title", excerpt: "摘要", excerptEn: "Summary",
  bodyText: "一\n\n二\n三\n四",
  blocks: [
    node("P", node("SPAN", "一"), node("BR"), node("BR"), "二"),
    node("OL", node("LI", node("B", node("STRONG", "三"))), node("LI", "四")),
  ],
};
const { post, blocks } = convert(sample, "Darrenus_rong");
assert.equal(post.publishedAt, "2026-12-24");
assert.equal(blocks.length, 3);
assert.equal(blocks[2].ordered, true);
assert.deepEqual(blocks[2].items[0], [{ text: "三", bold: true }]);
for (const invalid of [
  { byline: false }, { href: sample.href.replace("Darrenus_rong", "another") },
  { published: "2026-12-23T00:45:00+08:00" }, { bodyText: "一二三四五" },
  { blocks: [node("P", "[MaxDepth]")] }, { blocks: [node("IMG")] },
  { blocks: [node("P", { ...node("A", "一二三四"), href: "javascript:alert(1)" })] },
]) {
  assert.throws(() => convert({ ...sample, ...invalid }, "Darrenus_rong"));
}
console.log("Article import checks passed for text completeness, author, date, formatting and links.");
