import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import activity from "../content/project-activity.json";

const latestFirst = Object.entries(activity).sort(([, a], [, b]) => b.localeCompare(a)).map(([id]) => id);
const highlights = ["tickwitness", "bodycraft-oss", "coding-agent-from-scratch", "lumen"];

// Load each locale in a fresh Vite module graph, including the actual page CSS.
// Route/data checks alone cannot catch exceptions thrown during React rendering.
for (const language of ["zh", "en"]) {
  const location = { pathname: language === "en" ? "/en/" : "/", search: "", hash: "" };
  Object.defineProperty(globalThis, "location", { configurable: true, value: location });
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location } });
  const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: "custom" });
  try {
    const { isEnglish } = await server.ssrLoadModule("/src/i18n.ts");
    assert.equal(isEnglish, language === "en");
    const { default: ResumePage } = await server.ssrLoadModule("/src/ui/ResumePage.tsx");
    const { default: BlogPage } = await server.ssrLoadModule("/src/ui/BlogPage.tsx");
    const { BLOG_ENTRIES } = await server.ssrLoadModule("/src/content/blog.ts");
    const { localizedHref } = await server.ssrLoadModule("/src/i18n.ts");
    const { default: ProjectsPage } = await server.ssrLoadModule("/src/ui/ProjectsPage.tsx");
    const { default: ProjectPage } = await server.ssrLoadModule("/src/ui/ProjectPage.tsx");
    const { PROJECTS, HOME_PROJECTS } = await server.ssrLoadModule("/src/content/projects.ts");
    const { CONTENT } = await server.ssrLoadModule("/src/content/index.ts");

    const blog = renderToStaticMarkup(createElement(BlogPage));
    assert.ok(blog.includes(language === "en" ? "<h1>Thoughts</h1>" : "<h1>思考</h1>"));
    for (const post of BLOG_ENTRIES) {
      const link = `href="${localizedHref(post.href)}"`;
      assert.equal(blog.split(link).length, 2, `${language}: show ${post.slug} exactly once`);
      if (post.source === "x") assert.ok(blog.includes(link + ' target="_blank" rel="noopener noreferrer"'));
    }
    const resume = renderToStaticMarkup(createElement(ResumePage));
    assert.match(resume, /id="resume-title"/);
    for (const entry of CONTENT.resume.experience) {
      assert.ok(resume.includes(`id="${entry.id}"`), `${language}: missing experience ${entry.id}`);
    }
    assert.ok(resume.includes(language === "en" ? "/resume-en.pdf" : "/resume-zh.pdf"));

    const projects = renderToStaticMarkup(createElement(ProjectsPage));
    assert.match(projects, /id="projects-title"/);
    const ids = (items: { id: string }[]) => items.map(item => item.id);
    assert.deepEqual(ids(PROJECTS).filter(id => id in activity), latestFirst);
    assert.deepEqual(ids(HOME_PROJECTS).slice(0, highlights.length), latestFirst.filter(id => highlights.includes(id)));
    assert.deepEqual(ids(HOME_PROJECTS).sort(), ids(PROJECTS).sort());
    assert.equal(projects.match(/<time dateTime=/gi)?.length, latestFirst.length);
    for (const project of PROJECTS) {
      const prefix = language === "en" ? "/en" : "";
      assert.ok(projects.includes(`href="${prefix}/projects/${project.slug}"`));
      const detail = renderToStaticMarkup(createElement(ProjectPage, { project }));
      assert.match(detail, /id="project-title"/);
      assert.ok(detail.includes(`href="${prefix}/projects"`));
    }
    console.log(`${language}: thoughts, résumé, project listing and ${PROJECTS.length} project detail pages render successfully`);
  } finally {
    await server.close();
    Reflect.deleteProperty(globalThis, "location");
    Reflect.deleteProperty(globalThis, "window");
  }
}
