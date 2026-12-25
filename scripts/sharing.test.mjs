// Check the artifact a crawler receives, without running the app.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url));
const json = file => JSON.parse(read("content/" + file + ".json"));
const image = "/social/rong-he.png";
const png = read("dist" + image);
assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a");
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);

const routes = ["/", "/projects/", "/blog/", "/research/", "/resume/", "/ragent/", "/privacy/", "/terms/"];
for (const project of json("projects")) routes.push("/projects/" + project.slug + "/");
for (const post of json("blog")) routes.push("/blog/" + post.slug + "/");
for (const post of json("thoughts").xPosts) routes.push("/blog/x-" + post.id + "/");
const paths = [...routes, ...routes.map(path => "/en" + path), ...json("blog-pages").map(page => page.href)];
const origin = "https://rong.bio";

for (const path of paths) {
  const html = read("dist" + path + (path.endsWith("/") ? "index.html" : "")).toString();
  const head = html.split("</head>")[0];
  const article = /\/blog\/x-(\d+)\/$/.exec(path);
  if (article) {
    const match = html.match(/<script id="article-x-(\d+)" type="application\/json">([^<]*)<\/script>/);
    assert.ok(match && match[1] === article[1], "Missing article body at " + path);
    assert.deepEqual(JSON.parse(match[2]), json("x-articles/" + article[1]));
  } else assert.ok(!html.includes('id="article-x-'));
  function tag(name) {
    const tags = [...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)]
      .filter(match => match[1] === name);
    assert.equal(tags.length, 1, path + " must have one " + name);
    return tags[0][2];
  }
  assert.equal(html.match(/<title>/g)?.length, 1, path);
  const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.equal(tag("og:title"), title);
  assert.equal(tag("twitter:title"), title);
  assert.equal(tag("og:description"), tag("description"));
  assert.equal(tag("twitter:description"), tag("description"));
  assert.equal(tag("og:type"), /\/blog\/.+/.test(path) ? "article" : "website");
  assert.equal(tag("og:locale"), path.startsWith("/en/") ? "en_GB" : "zh_CN");
  assert.equal(tag("og:url"), origin + path);
  assert.ok(head.includes('<link rel="canonical" href="' + origin + path + '">'));
  assert.equal(tag("twitter:card"), "summary_large_image");
  assert.equal(tag("twitter:image"), origin + image);
  assert.equal(tag("og:image"), origin + image);
  assert.equal(tag("og:image:alt"), tag("twitter:image:alt"));
  assert.equal(tag("og:image:width"), String(png.readUInt32BE(16)));
  assert.equal(tag("og:image:height"), String(png.readUInt32BE(20)));
}
console.log("Checked large image previews and metadata on " + paths.length + " public pages.");
