import { isEnglish } from "../i18n";
import { formatDate } from "../i18n";
import { t, localizedHref } from "../i18n";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { PUBLICATIONS } from "../content/research";
import "./research.css";

export default function ResearchPage() {
  return (
    <div className="research-page">
      <SiteHeader current="research" />
      <main id="main-content">
        <section className="research-hero" aria-labelledby="research-title">
          <div className="research-container">
            <p className="research-eyebrow">{t("研究 / 论文")}</p>
            <h1 id="research-title">{t("学术研究")}</h1>
            <p className="research-intro">{t("论文、思考与可追溯的研究记录。")}</p>
            <div className="research-register">
              <span>{t("公开研究")}</span>
              <span>arXiv / Zenodo</span>
            </div>
          </div>
        </section>
        <section
          className="research-container research-list"
          aria-label={t("论文列表")}
        >
          {PUBLICATIONS.length === 0 ? (
            <p className="research-empty">{t("论文记录整理中。")}</p>
          ) : (
            PUBLICATIONS.map((paper, index) => (
              <article className="research-paper" key={paper.id}>
                <span className="research-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="research-paper-body">
                  <div className="research-paper-meta">
                    <time dateTime={paper.publishedAt}>
                      {formatDate(paper.publishedAt)}
                    </time>
                    <span>{paper.status}</span>
                  </div>
                  <h2>{paper.title}</h2>
                  <p className="research-authors">
                    {paper.authors.join(" · ")}
                  </p>
                  <p className="research-summary">{paper.summary}</p>
                  <div className="research-links">
                    {paper.links.map((link) => (
                      <a
                        key={link.platform}
                        href={localizedHref(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${paper.title} — ${link.platform}${isEnglish ? " (opens in a new tab)" : "（新窗口）"}`}
                      >
                        <span>
                          {link.platform} <span aria-hidden="true">↗</span>
                        </span>
                        <small>{link.identifier}</small>
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
