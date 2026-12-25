import { t, localizedHref } from "../i18n";
import { ProjectSiteHeader } from "./project-ui";
import "./projects.css";

export default function NotFoundPage() {
  return (
    <div className="projects-page projects-page--not-found">
      <ProjectSiteHeader />
      <main id="main-content" className="not-found-main">
        <section className="not-found" aria-labelledby="not-found-title">
          <p className="projects-eyebrow">404</p>
          <h1 id="not-found-title">{t("页面未找到")}</h1>
          <p>{t("这个地址不存在，或内容尚未公开。")}</p>
          <div className="not-found-actions">
            <a className="not-found-primary" href={localizedHref("/")}>{t("返回 RONG 主页")}<span aria-hidden="true">→</span></a>
            <a href={localizedHref("/ragent")}>{t("问 RONG")}</a>
            <a href={localizedHref("/projects")}>{t("查看项目")}</a>
            <a href={localizedHref("/resume")}>{t("查看简历")}</a>
          </div>
        </section>
      </main>
    </div>
  );
}
