import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import zh from "./content/profile.json";
import en from "./content/profile.en.json";
import projects from "./content/projects.json";
import englishProjects from "./content/projects.en.json";
import blog from "./content/blog.json";
import englishBlog from "./content/blog.en.json";
import articles from "./content/blog-pages.json";
import { xPosts } from "./content/thoughts.json";

type Page = { title: string; description: string; article?: boolean };
const pages = new Map<string, Page>();
for (const english of [false, true]) {
  const prefix = english ? "/en" : "";
  const { site, person } = english ? en : zh;
  pages.set(prefix + "/", { title: site.title, description: site.description });

  function add(path: string, title: string, description: string, article = false) {
    pages.set(prefix + path + "/", { title: title + " · " + person.name, description, article });
  }

  if (english) {
    add("/ragent", "Ask RONG", "Ask about Rong He’s projects, research and experience, with links to public sources.");
    add("/resume", "Résumé", "Rong He’s education and work on AI agents, backend systems and industrial computer vision.");
    add("/projects", "Projects", "Explore Rong He’s coding agent, TickWitness and other software projects.");
    add("/research", "Research", "Rong He’s research papers and preprints on arXiv and Zenodo.");
    add("/blog", "Thoughts", "Essays and reading notes on AI, work and life.");
    add("/privacy", "Privacy policy", "How rong.bio handles your data when you visit the site or use Ask RONG.");
    add("/terms", "Terms of use", "Terms for using rong.bio, Ask RONG and the material on this site.");
  } else {
    add("/ragent", "Ask RONG", "向 Ask RONG 提问，了解贺融的项目、研究与工作经历，查阅公开来源。");
    add("/resume", "简历", "贺融的教育背景，以及在 AI Agent、后端开发和工业视觉方面的工作经历。");
    add("/projects", "项目", "贺融的编程 Agent、量化研究工具 TickWitness 和其他项目。");
    add("/research", "学术研究", "贺融的论文与研究记录，附 arXiv 和 Zenodo 原文链接。");
    add("/blog", "思考", "关于 AI、工作与生活的随笔和阅读笔记。");
    add("/privacy", "隐私政策", "访问 rong.bio 或使用 Ask RONG 时，网站如何处理你的数据。");
    add("/terms", "使用条款", "使用 rong.bio、Ask RONG 和站内资料时适用的条款。");
  }
  for (const project of english ? englishProjects : projects) {
    add("/projects/" + project.slug, project.name, project.summary);
  }
  for (const post of xPosts) {
    add("/blog/x-" + post.id, english ? post.titleEn : post.title, english ? post.excerptEn : post.excerpt, true);
  }
  for (const post of english ? englishBlog : blog) {
    add("/blog/" + post.slug, post.title, post.subtitle || post.title, true);
  }
}
for (const post of articles) {
  pages.set(post.href, { title: post.title + " · 贺融", description: post.excerpt, article: true });
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

// Cards must be present in the HTTP response, before any JavaScript runs.
function pageHtml(template: string, path: string) {
  const page = pages.get(path);
  if (!page) return template.replace("<!-- page-metadata -->", '<title>页面未找到 · Rong He</title><meta name="robots" content="noindex">');
  const english = path.startsWith("/en/");
  const root = "https://" + zh.site.domain;
  const url = root + path;
  const image = root + "/social/rong-he.png";
  const alt = english ? "Rong He — AI agents and quantitative research" : "贺融 / Rong He · AI Agent 与量化研究";
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const plain = english ? path.slice(3) : path;
  const article = /^\/blog\/x-(\d+)\/$/.exec(plain);
  if (article) {
    const body = readFileSync(new URL(`./content/x-articles/${article[1]}.json`, import.meta.url), "utf8");
    const json = JSON.stringify(JSON.parse(body)).replaceAll("<", "\\u003c");
    template = template.replace("</body>", () =>
      `<script id="article-x-${article[1]}" type="application/json">${json}</script></body>`);
  }
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${url}">`,
    ...(!path.endsWith(".html") ? [
      `<link rel="alternate" hreflang="zh-CN" href="${root}${plain}">`,
      `<link rel="alternate" hreflang="en" href="${root}/en${plain}">`,
    ] : []),
    `<meta property="og:type" content="${page.article ? "article" : "website"}">`,
    `<meta property="og:site_name" content="${english ? en.site.title : zh.site.title}">`,
    `<meta property="og:locale" content="${english ? "en_GB" : "zh_CN"}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${alt}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:image:alt" content="${alt}">`,
  ];
  return template.replace('<html lang="zh-CN">', english ? '<html lang="en">' : '<html lang="zh-CN">')
    .replace("<!-- page-metadata -->", () => head.join("\n    "));
}

function staticPages(): Plugin {
  return {
    name: "static-page-metadata",
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html;
      const path = (ctx.originalUrl || ctx.path).split("?")[0].replace(/(\/index\.html|\/)$/, "");
      return pageHtml(html, path + "/");
    },
    writeBundle() {
      const dist = new URL("./dist/", import.meta.url);
      const index = readFileSync(new URL("index.html", dist), "utf8");
      writeFileSync(new URL("404.html", dist), pageHtml(index, "/404.html"));
      // Direct links on GitHub Pages need their own entry points to return HTTP 200.
      for (const path of pages.keys()) {
        const standalone = path.endsWith(".html");
        const file = new URL(path.slice(1) + (standalone ? "" : "index.html"), dist);
        mkdirSync(new URL(".", file), { recursive: true });
        const template = standalone
          ? readFileSync(file, "utf8").replace("<html>", '<html lang="zh-CN">')
            .replace(/<title>[^<]*<\/title>/i, "").replace("<style>", "<!-- page-metadata --><style>")
          : index;
        if (!template.includes("<!-- page-metadata -->")) throw new Error("Missing page metadata placeholder at " + path);
        writeFileSync(file, pageHtml(template, path));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), staticPages()],
  build: {
    target: "es2022",
    assetsInlineLimit: 2048,
  },
});
