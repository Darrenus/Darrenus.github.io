import { useEffect } from "react";
import { isEnglish, t, localizedHref } from "../i18n";
import { FEATURED_POST, TIMELINE, blogDate } from "../content/blog";
import { xHandle } from "../../content/thoughts.json";
import EssayCover from "./EssayCover";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import "./research.css";
import "./blog.css";

const intro = t("关于 AI、工作与生活的随笔和阅读笔记。");
const monthLabel = new Intl.DateTimeFormat(isEnglish ? "en-GB" : "zh-CN", {
  year: "numeric", month: "long", timeZone: "UTC",
});

function Arrow({ external = false }: { external?: boolean }) {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 12h17m-7-7 7 7-7 7" transform={external ? "rotate(-45 12 12)" : undefined} />
    </svg>
  );
}

export default function BlogPage() {
  useEffect(() => {
    document.title = t("思考 · Rong He");
    document.querySelector('meta[name="description"]')?.setAttribute("content", intro);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", intro);
  }, []);

  const feature = FEATURED_POST;
  const onX = feature?.source === "x";
  return (
    <div className="research-page blog-page">
      <SiteHeader current="blog" />
      <main className="research-container" id="main-content">
        <header className="thoughts-heading">
          <h1>{t("思考")}</h1>
          <p>{intro}</p>
          {xHandle && (
            <a href={`https://x.com/${xHandle}`} target="_blank" rel="noopener noreferrer" aria-label={t("在 X 上关注我") + " @" + xHandle}>
              <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">
                <path d="M4 3h4l12 18h-4L4 3ZM20 3l-7 8M4 21l7-8" />
              </svg>
              @{xHandle} <Arrow external />
            </a>
          )}
        </header>

        {feature && (
          <article className="thoughts-feature">
            <a href={localizedHref(feature.href)} target={onX ? "_blank" : undefined}
              rel={onX ? "noopener noreferrer" : undefined}>
              <EssayCover />
              <div className="feature-copy">
                <div className="feature-meta">
                  <span><span aria-hidden="true">✦</span> {t("精选文章")}</span>
                  <time dateTime={feature.publishedAt}>{blogDate(feature.publishedAt)}</time>
                </div>
                <h2 aria-label={feature.title}>{feature.title.split(/[：:]/, 1)[0]}</h2>
                <p>{feature.excerpt}</p>
                <span className="feature-read">{onX ? t("在 X 上阅读") : t("阅读全文")} <Arrow external={onX} /></span>
              </div>
            </a>
          </article>
        )}

        {TIMELINE.length > 0 && (
          <section className="thoughts-timeline" aria-labelledby="timeline-title">
            <h2 id="timeline-title">{t("时间线")}</h2>
            {TIMELINE.map(([month, entries]) => (
              <section key={month} className="thoughts-month">
                <h3><time dateTime={month}>{monthLabel.format(new Date(month + "-01"))}</time></h3>
                <ol>
                  {entries.map(post => {
                    const external = post.source === "x";
                    return (
                      <li key={post.slug}>
                        <a href={localizedHref(post.href)} target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}>
                          <div className="thoughts-meta">
                            <time dateTime={post.publishedAt} aria-label={blogDate(post.publishedAt)}>
                              {post.publishedAt.slice(8)}{isEnglish ? "" : " 日"}
                            </time>
                            <span>{post.category}</span>
                            <span>{external ? t("在 X 上阅读") : t("本站")}</span>
                          </div>
                          <h4>{post.title}</h4>
                          <p>{post.excerpt}</p>
                          <Arrow external={external} />
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
            {xHandle && (
              <a className="thoughts-all" href={"https://x.com/" + xHandle + "/articles"} target="_blank" rel="noopener noreferrer">
                {t("查看全部 X 长文")} <Arrow external />
              </a>
            )}
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
