import { HOME_PROJECTS, PROJECTS, projectCommitDate } from "../content/projects";
import { t, localizedHref, formatDate } from "../i18n";
import SiteFooter from "./SiteFooter";
import { formatPeriod, type ProjectEntry } from "../content";
import { ProjectLinks, ProjectSiteHeader, ProjectTags } from "./project-ui";
import "./projects.css";

function ProjectDate({ project }: { project: ProjectEntry }) {
  const date = projectCommitDate(project.id);
  return date
    ? <time dateTime={date}>{t("GitHub 最近提交")} {formatDate(date)}</time>
    : <time>{formatPeriod(project.period)}</time>;
}

export default function ProjectsPage() {
  return (
    <div className="projects-page">
      <ProjectSiteHeader current="projects" />
      <main id="main-content">
        <section className="projects-hero" aria-labelledby="projects-title">
          <div className="projects-container">
            <p className="projects-eyebrow">{t("全部项目")} · {PROJECTS.length}</p>
            <h1 id="projects-title">{t("项目")}</h1>
            <p>{t("围绕 AI Agent、算法系统、产品体验与智能硬件的公开项目记录。")}</p>
          </div>
        </section>

        <section className="projects-container projects-list" aria-label={t("项目列表")}>
          {PROJECTS.map((project, index) => (
            <article className="project-row" key={project.id}>
              <div className="project-row-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
              <div className="project-row-main">
                <div className="project-row-meta">
                  {HOME_PROJECTS.includes(project) && <span className="featured-label">{t("精选")}</span>}
                  <ProjectDate project={project} />
                  <span>{project.role}</span>
                </div>
                <h2><a href={localizedHref(`/projects/${project.slug}`)}>{project.name}</a></h2>
                {project.subtitle && <p className="project-subtitle">{project.subtitle}</p>}
                <p className="project-summary">{project.summary}</p>
                <ProjectTags tags={project.tags} />
              </div>
              <div className="project-row-aside">
                {project.metrics.length > 0 && (
                  <div className="project-mini-metrics">
                    {project.metrics.map((metric) => (
                      <div key={metric.label}>
                        <strong>{metric.value}</strong>
                        <span>{metric.label}</span>
                        {metric.qualifier && <small>{metric.qualifier}</small>}
                      </div>
                    ))}
                  </div>
                )}
                <a className="project-detail-link" href={localizedHref(`/projects/${project.slug}`)}>
                  {t("查看项目")}<span aria-hidden="true">→</span>
                </a>
                <ProjectLinks links={project.links.filter((link) => link.kind !== "internal")} compact />
              </div>
            </article>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
