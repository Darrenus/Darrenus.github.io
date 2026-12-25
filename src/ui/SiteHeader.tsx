import { useEffect, useRef, useState, type ReactNode } from "react";
import { t, localizedHref, isEnglish } from "../i18n";
import LanguageSwitch from "./LanguageSwitch";

const links = [
  { id: "projects", href: "/projects", label: t("项目") },
  { id: "research", href: "/research", label: t("学术研究") },
  { id: "blog", href: "/blog", label: t("思考") },
  { id: "resume", href: "/resume", label: t("简历") },
] as const;

export default function SiteHeader({
  current,
  actions,
}: {
  current?: "home" | "projects" | "resume" | "research" | "blog" | "ragent";
  actions?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const home = current === "home";

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return (
    <>
      <a className="skip-link" href="#main-content">{t("跳至内容")}</a>
      <header className={home ? "site-header home-header" : "site-header"} ref={header}>
        <a className="site-wordmark" href={localizedHref("/")} aria-label={t("贺融首页")}>
          <span className="wordmark-orbit" aria-hidden="true" />
          {isEnglish ? "Rong He" : "贺融"}
          <span className="wordmark-edition">{isEnglish ? "/ 贺融" : "/ Rong He"}</span>
        </a>
        {!actions && (
          <div className="quick-links">
            <a href={localizedHref("/projects")}>{t("项目")}</a>
            <a href={localizedHref("/resume")}>{t("简历")}</a>
          </div>
        )}
        <button className="nav-toggle" type="button" ref={toggle} aria-label={t("菜单")}
          aria-controls="site-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d={open ? "M5 5l14 14M5 19 19 5" : "M2 8h20M2 16h20"} />
          </svg>
        </button>
        <nav className="site-nav" id="site-nav" data-open={open} aria-label={t("主导航")} onClick={() => setOpen(false)}>
          {links.map(item => (
            <a key={item.id} href={localizedHref(item.href)} aria-current={current === item.id ? "page" : undefined}>
              {item.label}
            </a>
          ))}
          {home && <a href="#site-footer">{t("联系")}</a>}
        </nav>
        <LanguageSwitch />
        {actions && <div className="site-actions">{actions}</div>}
      </header>
    </>
  );
}
