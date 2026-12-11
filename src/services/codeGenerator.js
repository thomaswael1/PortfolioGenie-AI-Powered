// src/services/codeGenerator.js
// Part 6 — Code Generator
// Turns the portfolio data (+ chosen template + language) into the files of a
// standalone, ready-to-run Vite + React project.
//
// Public API:
//   generatePortfolioProject({ data, templateId, language, cssText }) -> [{ path, content }]
//   generateStaticHtml({ data, templateId, language, cssText }) -> [{ path, content }]

import { normalizePortfolio } from "../data/defaultPortfolio.js";

const TEMPLATE_META = {
  editorial: { component: "TemplateEditorial", file: "TemplateEditorial.jsx" },
  studio: { component: "TemplateStudio", file: "TemplateStudio.jsx" },
  grid: { component: "TemplateGrid", file: "TemplateGrid.jsx" },
};

const UI_TEXT = {
  en: {
    dir: "ltr",
    talk: "Let's talk", works: "Selected work", projects: "projects", viewProject: "View project",
    empty: "Your projects will appear here.", skillsEyebrow: "What I work with", skillsTitle: "My skills",
    experience: "Experience", education: "Education", expEduLabel: "Experience and education",
    contact: "Contact", brandStudio: "My Portfolio", brandGrid: "Portfolio", hello: "Hello, I'm",
    hint: "Scroll to explore ↓", skillsStudio: "Skills", background: "Experience & Education",
    start: "Let's work together", motion: ["IDEAS", "IN MOTION"], gridWork: "Selected work",
    gridSkills: "Tools & skills", resume: "View résumé", whatsapp: "Message on WhatsApp",
    emailLabel: "Email", social: "Social profiles", portrait: "Profile portrait", top: "Back to top",
    navLabel: "Portfolio sections",
  },
  ar: {
    dir: "rtl",
    talk: "لنتحدث", works: "أعمال مختارة", projects: "مشاريع", viewProject: "عرض المشروع",
    empty: "ستظهر مشاريعك هنا عند إضافتها.", skillsEyebrow: "أدوات ومهارات", skillsTitle: "مهاراتي",
    experience: "الخبرة المهنية", education: "التعليم", expEduLabel: "الخبرة والتعليم",
    contact: "تواصل", brandStudio: "معرض أعمالي", brandGrid: "معرض الأعمال", hello: "مرحبًا، أنا",
    hint: "اكتشف أعمالي ↓", skillsStudio: "المهارات", background: "الخبرة والتعليم",
    start: "لنعمل معًا", motion: ["أفكار", "تتحرك"], gridWork: "أعمالي — مشاريع مختارة",
    gridSkills: "أدواتي ومهاراتي", resume: "عرض السيرة الذاتية", whatsapp: "راسلني على واتساب",
    emailLabel: "البريد الإلكتروني", social: "الحسابات الاجتماعية", portrait: "الصورة الشخصية",
    top: "العودة للأعلى", navLabel: "أقسام البورتفوليو",
  },
};

const jsonLiteral = (value) => JSON.stringify(value, null, 2);

function safeFileName(name) {
  return String(name || "portfolio")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "portfolio";
}

/* -------------------------------------------------------------------------- */
/* Shared helper files (copied into the exported project)                      */
/* -------------------------------------------------------------------------- */

const HELPERS_JS = `// Small helpers used by the portfolio templates.

const WEBMAIL = {
  gmail: ["gmail.com", "googlemail.com"],
  yahoo: ["yahoo.com", "yahoo.co.uk", "yahoo.ca", "yahoo.com.au", "yahoo.co.in", "ymail.com", "rocketmail.com"],
  outlook: ["outlook.com", "hotmail.com", "live.com", "msn.com"],
};

export function getEmailLinkProps(value) {
  const email = String(value || "").trim();
  const domain = email.split("@").at(-1)?.toLowerCase() || "";
  const to = encodeURIComponent(email);
  if (WEBMAIL.gmail.includes(domain)) return { href: "https://mail.google.com/mail/?view=cm&fs=1&to=" + to, target: "_blank", rel: "noopener noreferrer" };
  if (WEBMAIL.yahoo.includes(domain) || domain.startsWith("yahoo.")) return { href: "https://compose.mail.yahoo.com/?to=" + to, target: "_blank", rel: "noopener noreferrer" };
  if (WEBMAIL.outlook.includes(domain)) return { href: "https://outlook.live.com/mail/0/deeplink/compose?to=" + to, target: "_blank", rel: "noopener noreferrer" };
  return { href: "mailto:" + email };
}

export function getWhatsAppUrl(value) {
  const digits = String(value || "").replace(/[^0-9]/g, "");
  return digits.length >= 8 ? "https://wa.me/" + digits : "";
}

export function scrollToSection(event, targetId) {
  event.preventDefault();
  const target = document.getElementById(targetId);
  if (!target) return;
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top, behavior });
}
`;

const SHARED_COMPONENTS_JSX = `import { useEffect, useState } from "react";
import { getEmailLinkProps, getWhatsAppUrl } from "../helpers.js";

export function ProjectImage({ src, alt, fallback, ...props }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return fallback;
  return <img {...props} src={src} alt={alt || ""} onError={() => setFailed(true)} />;
}

export function EmailLink({ email, ui, className = "" }) {
  if (!email) return null;
  return (
    <a {...getEmailLinkProps(email)} className={className} aria-label={ui.emailLabel + ": " + email}>
      <svg className="contact-icon email-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
      {email}<span className="contact-arrow" aria-hidden="true">↗</span>
    </a>
  );
}

export function WhatsAppLink({ phone, ui, className = "" }) {
  if (!phone) return null;
  const href = getWhatsAppUrl(phone);
  if (!href) return <span className={className}>{phone}</span>;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" aria-label={ui.whatsapp + ": " + phone}>
      <svg className="contact-icon whatsapp-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.96 9.96 0 0 0-8.55 15.1L2 22l5.04-1.32A9.96 9.96 0 1 0 12.04 2Zm0 18.18c-1.52 0-3.02-.4-4.33-1.16l-.31-.18-2.99.78.8-2.91-.2-.32A8.2 8.2 0 1 1 12.04 20.18Zm4.5-6.15c-.25-.13-1.5-.74-1.73-.82-.23-.08-.4-.13-.57.13-.17.25-.65.82-.8.99-.15.17-.3.19-.55.06-.25-.13-1.06-.39-2.02-1.24-.75-.66-1.25-1.48-1.4-1.73-.14-.25-.01-.39.11-.51.11-.11.25-.29.38-.44.12-.15.16-.25.25-.42.08-.17.04-.32-.02-.45-.06-.12-.57-1.37-.78-1.87-.21-.49-.42-.42-.57-.43h-.49c-.17 0-.44.06-.67.32s-.88.86-.88 2.1.9 2.44 1.03 2.61c.12.16 1.77 2.71 4.29 3.8.6.26 1.06.41 1.43.52.6.19 1.15.16 1.58.1.48-.07 1.5-.61 1.71-1.2.21-.59.21-1.1.15-1.2-.06-.1-.23-.16-.48-.29Z" /></svg>
      {phone}<span className="contact-arrow" aria-hidden="true">↗</span>
    </a>
  );
}

export function SocialLinks({ links = [], ui }) {
  if (!links.length) return null;
  return (
    <nav className="portfolio-social-links" aria-label={ui.social}>
      {links.map((link, index) => (
        <a key={link.label + "-" + index} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<span aria-hidden="true">↗</span></a>
      ))}
    </nav>
  );
}

export function Portrait({ src, name, resumeUrl, ui }) {
  const [resumeHref, setResumeHref] = useState(resumeUrl || "");
  useEffect(() => {
    if (!resumeUrl || !resumeUrl.startsWith("data:application/pdf;base64,")) {
      setResumeHref(resumeUrl || "");
      return undefined;
    }
    try {
      const binary = atob(resumeUrl.slice(resumeUrl.indexOf(",") + 1));
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const objectUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      setResumeHref(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } catch {
      setResumeHref("");
      return undefined;
    }
  }, [resumeUrl]);

  return (
    <div className="portfolio-profile-extras">
      {src && <img className="portfolio-portrait" src={src} alt={name || ui.portrait} loading="lazy" decoding="async" />}
      {resumeHref && <a className="resume-link" href={resumeHref} target="_blank" rel="noopener noreferrer">{ui.resume} <span aria-hidden="true">↗</span></a>}
    </div>
  );
}

export function Credentials({ experience = [], education = [], ui, id, idPrefix = "" }) {
  const sections = [
    { key: "experience", title: ui.experience, items: experience },
    { key: "education", title: ui.education, items: education },
  ].filter((section) => section.items.length);
  if (!sections.length) return null;
  return (
    <section className="portfolio-credentials" id={id} aria-label={ui.expEduLabel}>
      {sections.map((section) => (
        <div className="credential-section" id={idPrefix ? idPrefix + "-" + section.key : undefined} key={section.key}>
          <h2>{section.title}</h2>
          <div className="credential-list">
            {section.items.map((item, index) => (
              <article className="credential-item" key={item.title + "-" + index}>
                <div className="credential-heading"><h3>{item.title}</h3>{item.period && <span>{item.period}</span>}</div>
                {item.organization && <p className="credential-organization">{item.organization}</p>}
                {item.description && <p className="credential-description">{item.description}</p>}
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
`;

/* -------------------------------------------------------------------------- */
/* Templates (standalone versions that read the exported portfolio.json)       */
/* -------------------------------------------------------------------------- */

const TEMPLATE_EDITORIAL = `import { Credentials, EmailLink, Portrait, ProjectImage, SocialLinks, WhatsAppLink } from "./shared.jsx";
import { scrollToSection } from "../helpers.js";

export default function TemplateEditorial({ p, ui, lang }) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  return (
    <div className="portfolio portfolio-editorial" dir={dir} lang={lang}>
      {(p.profileImageUrl || p.resumeUrl) && (
        <header className="editorial-nav"><Portrait src={p.profileImageUrl} name={p.name} resumeUrl={p.resumeUrl} ui={ui} /></header>
      )}
      <main id="top">
        <section className="editorial-hero">
          {p.availability && <p className="eyebrow">{p.availability}</p>}
          {p.name && <h1 className="portfolio-name">{p.name}</h1>}
          {p.title && <h2 className="portfolio-title">{p.title}</h2>}
          {p.bio && <p className="hero-bio">{p.bio}</p>}
          {(p.email || p.phone) && <a className="text-link portfolio-contact-link" href="#portfolio-contact" onClick={(e) => scrollToSection(e, "portfolio-contact")}>{ui.talk} <span aria-hidden="true">↓</span></a>}
        </section>

        <section className="portfolio-section" aria-labelledby="editorial-work-heading">
          <div className="section-heading"><h2 id="editorial-work-heading">01 / {ui.works}</h2><span>{String(p.projects.length).padStart(2, "0")} {ui.projects}</span></div>
          <div className="editorial-projects">
            {p.projects.length ? p.projects.map((project, index) => (
              <article className="editorial-card" key={project.title + "-" + index}>
                <div className={"project-art art-" + project.color}>
                  <ProjectImage src={project.imageUrl} alt={project.title} loading="lazy" decoding="async" fallback={<><span className="art-index">0{index + 1}</span><span className="art-shape">✳</span></>} />
                </div>
                <div className="project-meta">
                  <div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    {project.role && <small className="project-role">{project.role}</small>}
                    {project.url && <a className="project-link" href={project.url} target="_blank" rel="noopener noreferrer">{ui.viewProject} <span aria-hidden="true">↗</span></a>}
                  </div>
                  {project.year && <span>{project.year}</span>}
                </div>
              </article>
            )) : <p className="empty-note">{ui.empty}</p>}
          </div>
        </section>

        <Credentials experience={p.experience} education={p.education} ui={ui} />

        {p.skills.length > 0 && (
          <section className="editorial-bottom editorial-skills" aria-labelledby="editorial-skills-heading">
            <div><span className="eyebrow">02 / {ui.skillsEyebrow}</span><h2 id="editorial-skills-heading">{ui.skillsTitle}</h2></div>
            <div><div className="skill-list">{p.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div>
          </section>
        )}

        <footer className="portfolio-footer" id="portfolio-contact">
          <span>{p.location || ""}</span>
          <div className="footer-links">
            <EmailLink email={p.email} ui={ui} className="portfolio-email-link" />
            <WhatsAppLink phone={p.phone} ui={ui} className="portfolio-email-link" />
            <SocialLinks links={p.socialLinks} ui={ui} />
          </div>
        </footer>
      </main>
    </div>
  );
}
`;

const TEMPLATE_STUDIO = `import { Credentials, EmailLink, Portrait, ProjectImage, SocialLinks, WhatsAppLink } from "./shared.jsx";
import { scrollToSection } from "../helpers.js";

export default function TemplateStudio({ p, ui, lang }) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  return (
    <div className="portfolio portfolio-studio" dir={dir} lang={lang}>
      <header className="studio-nav">
        <span className="studio-wordmark">{ui.brandStudio}</span>
        <nav className="studio-nav-links" aria-label={ui.navLabel}>
          <a href="#studio-projects" onClick={(e) => scrollToSection(e, "studio-projects")}>{ui.works}</a>
          {(p.experience.length > 0 || p.education.length > 0) && <a href="#studio-background" onClick={(e) => scrollToSection(e, "studio-background")}>{ui.background}</a>}
          {p.skills.length > 0 && <a href="#studio-skills" onClick={(e) => scrollToSection(e, "studio-skills")}>{ui.skillsStudio}</a>}
        </nav>
        {(p.profileImageUrl || p.resumeUrl) && <Portrait src={p.profileImageUrl} name={p.name} resumeUrl={p.resumeUrl} ui={ui} />}
        {(p.email || p.phone) && <a href="#portfolio-contact" onClick={(e) => scrollToSection(e, "portfolio-contact")} className="studio-contact portfolio-contact-link">{ui.contact} <span aria-hidden="true">↓</span></a>}
      </header>

      <main id="top">
        <section className="studio-hero">
          {p.availability && <p className="eyebrow">{p.availability}</p>}
          <p className="eyebrow studio-greeting">{ui.hello}</p>
          {p.name && <h1 className="portfolio-name">{p.name}</h1>}
          {p.title && <h2 className="portfolio-title">{p.title}</h2>}
          {p.bio && <p className="studio-bio">{p.bio}</p>}
          <div className="studio-orb" aria-hidden="true"><span>✳</span></div>
        </section>

        <section id="studio-projects" className="portfolio-section studio-work" aria-labelledby="studio-work-heading">
          <div className="section-heading"><h2 id="studio-work-heading">{ui.works}</h2><span>{ui.hint}</span></div>
          <div className="studio-projects">
            {p.projects.length ? p.projects.map((project, index) => (
              <article className={"studio-card art-" + project.color} key={project.title + "-" + index}>
                <div className="studio-card-top"><span aria-hidden="true">0{index + 1}</span><span>{project.year}</span></div>
                <div className="studio-card-illustration">
                  <ProjectImage src={project.imageUrl} alt={project.title} loading="lazy" decoding="async" fallback={<span aria-hidden="true">{index % 3 === 0 ? "◒" : index % 3 === 1 ? "✳" : "◈"}</span>} />
                </div>
                <div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  {project.role && <small>{project.role}</small>}
                  {project.url && <a className="project-link" href={project.url} target="_blank" rel="noopener noreferrer">{ui.viewProject} <span aria-hidden="true">↗</span></a>}
                </div>
              </article>
            )) : <p className="empty-note">{ui.empty}</p>}
          </div>
        </section>

        {p.skills.length > 0 && (
          <section className="studio-about" id="studio-skills" aria-labelledby="studio-skills-heading">
            <h2 className="eyebrow" id="studio-skills-heading">{ui.skillsStudio}</h2>
            <div className="skill-list">{p.skills.map((skill, index) => <span key={skill}>0{index + 1} — {skill}</span>)}</div>
            {p.location && <p>{p.location}</p>}
          </section>
        )}

        <Credentials experience={p.experience} education={p.education} ui={ui} id="studio-background" idPrefix="studio" />
      </main>

      <footer className="portfolio-footer" id="portfolio-contact">
        <span>© {new Date().getFullYear()} {p.name || ""}</span>
        <div className="footer-links">
          <EmailLink email={p.email} ui={ui} className="portfolio-email-link" />
          <WhatsAppLink phone={p.phone} ui={ui} className="portfolio-email-link" />
          <SocialLinks links={p.socialLinks} ui={ui} />
        </div>
      </footer>
    </div>
  );
}
`;

const TEMPLATE_GRID = `import { Credentials, EmailLink, Portrait, ProjectImage, SocialLinks, WhatsAppLink } from "./shared.jsx";
import { scrollToSection } from "../helpers.js";

export default function TemplateGrid({ p, ui, lang }) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  return (
    <div className="portfolio portfolio-grid" dir={dir} lang={lang}>
      <header className="grid-nav">
        <a className="grid-wordmark" href="#top" aria-label={ui.top}>{ui.brandGrid}</a>
        {(p.profileImageUrl || p.resumeUrl) && <Portrait src={p.profileImageUrl} name={p.name} resumeUrl={p.resumeUrl} ui={ui} />}
        {(p.email || p.phone) && <a className="portfolio-contact-link" href="#portfolio-contact" onClick={(e) => scrollToSection(e, "portfolio-contact")}>{ui.start} <span aria-hidden="true">↓</span></a>}
      </header>

      <main id="top">
        <section className="grid-hero">
          <div className="grid-hero-copy">
            {p.availability && <p className="eyebrow">{p.availability}</p>}
            {p.name && <h1 className="portfolio-name">{p.name}</h1>}
            {p.title && <h2 className="portfolio-title">{p.title}</h2>}
            {p.bio && <p className="grid-bio">{p.bio}</p>}
          </div>
          <div className="grid-hero-art"><span>✳</span><small className="grid-art-caption"><span>{ui.motion[0]}</span><span>{ui.motion[1]}</span></small></div>
        </section>

        <section className="grid-project-section" id="grid-project-section">
          <div className="section-heading"><h2>{ui.gridWork}</h2><span>{p.projects.length} {ui.projects}</span></div>
          <div className="grid-projects">
            {p.projects.length ? p.projects.map((project, index) => (
              <article className={"grid-project-card art-" + project.color} key={project.title + "-" + index}>
                <div className="grid-project-art">
                  <ProjectImage src={project.imageUrl} alt={project.title} loading="lazy" decoding="async" fallback={<><span>0{index + 1}</span><b>{index % 2 ? "◌" : "✳"}</b></>} />
                </div>
                <div className="grid-project-details">
                  <div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    {project.role && <small className="project-role">{project.role}</small>}
                    {project.url && <a className="project-link" href={project.url} target="_blank" rel="noopener noreferrer">{ui.viewProject} <span aria-hidden="true">↗</span></a>}
                  </div>
                  {project.year && <span>{project.year} ↗</span>}
                </div>
              </article>
            )) : <p className="empty-note">{ui.empty}</p>}
          </div>
        </section>

        <Credentials experience={p.experience} education={p.education} ui={ui} />

        {p.skills.length > 0 && (
          <section className="grid-skills">
            <h2 className="eyebrow">{ui.gridSkills}</h2>
            <div className="skill-list">{p.skills.map((skill) => <span key={skill}>{skill} ↗</span>)}</div>
          </section>
        )}
      </main>

      <footer className="portfolio-footer" id="portfolio-contact">
        <span>{p.name || ""} · {new Date().getFullYear()}</span>
        <div className="footer-links">
          <EmailLink email={p.email} ui={ui} className="portfolio-email-link" />
          <WhatsAppLink phone={p.phone} ui={ui} className="portfolio-email-link" />
          <SocialLinks links={p.socialLinks} ui={ui} />
        </div>
      </footer>
    </div>
  );
}
`;

const TEMPLATE_SOURCES = {
  editorial: TEMPLATE_EDITORIAL,
  studio: TEMPLATE_STUDIO,
  grid: TEMPLATE_GRID,
};

/* -------------------------------------------------------------------------- */
/* Public: React / Vite project                                                */
/* -------------------------------------------------------------------------- */

export function generatePortfolioProject({ data, templateId = "editorial", language = "en", cssText = "" }) {
  const meta = TEMPLATE_META[templateId] || TEMPLATE_META.editorial;
  const id = TEMPLATE_META[templateId] ? templateId : "editorial";
  const lang = language === "ar" ? "ar" : "en";
  const portfolio = normalizePortfolio(data, lang);
  const ui = UI_TEXT[lang];
  const slug = safeFileName(portfolio.name);
  const pageTitle = portfolio.name
    ? `${portfolio.name}${portfolio.title ? " — " + portfolio.title : ""}`
    : "My Portfolio";
  const description = (portfolio.bio || "Personal portfolio").replace(/\s+/g, " ").slice(0, 160);

  const files = [];

  files.push({
    path: "package.json",
    content: jsonLiteral({
      name: slug,
      private: true,
      version: "1.0.0",
      type: "module",
      scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
      dependencies: { react: "^18.3.1", "react-dom": "^18.3.1" },
      devDependencies: { "@vitejs/plugin-react": "^4.3.4", vite: "^5.4.11" },
    }) + "\n",
  });

  files.push({
    path: "vite.config.js",
    content: `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [react()] });
`,
  });

  files.push({
    path: "index.html",
    content: `<!doctype html>
<html lang="${lang}" dir="${ui.dir}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:title" content="${escapeHtml(pageTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,
  });

  files.push({
    path: "src/main.jsx",
    content: `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
`,
  });

  files.push({
    path: "src/App.jsx",
    content: `import ${meta.component} from "./templates/${meta.file}";
import portfolio from "./portfolio.json";

// All the portfolio content lives in src/portfolio.json — edit it to update the site.
const ui = ${jsonLiteral(ui).replace(/\n/g, "\n")};

export default function App() {
  return <${meta.component} p={portfolio} ui={ui} lang="${lang}" />;
}
`,
  });

  files.push({ path: "src/portfolio.json", content: jsonLiteral(portfolio) + "\n" });
  files.push({ path: "src/helpers.js", content: HELPERS_JS });
  files.push({ path: "src/templates/shared.jsx", content: SHARED_COMPONENTS_JSX });
  files.push({ path: `src/templates/${meta.file}`, content: TEMPLATE_SOURCES[id].replace(/TemplateEditorial|TemplateStudio|TemplateGrid/, meta.component) });
  files.push({ path: "src/styles.css", content: buildExportCss(cssText) });
  files.push({ path: ".gitignore", content: "node_modules\ndist\n.DS_Store\n" });
  files.push({
    path: "README.md",
    content: `# ${pageTitle}

Portfolio generated with **PortfolioGenie**.

## Run it

\`\`\`bash
npm install
npm run dev
\`\`\`

Build for production with \`npm run build\` (output in \`dist/\`).

## Edit your content

All text, projects and links are stored in \`src/portfolio.json\`.
`,
  });

  return files;
}

/* -------------------------------------------------------------------------- */
/* Public: single-file static HTML (no build step)                             */
/* -------------------------------------------------------------------------- */

export function generateStaticHtml({ data, templateId = "editorial", language = "en", cssText = "" }) {
  const lang = language === "ar" ? "ar" : "en";
  const p = normalizePortfolio(data, lang);
  const ui = UI_TEXT[lang];
  const id = TEMPLATE_META[templateId] ? templateId : "editorial";
  const pageTitle = p.name ? `${p.name}${p.title ? " — " + p.title : ""}` : "My Portfolio";
  const description = (p.bio || "Personal portfolio").replace(/\s+/g, " ").slice(0, 160);
  const esc = escapeHtml;
  const phoneHref = p.phone ? "https://wa.me/" + String(p.phone).replace(/[^0-9]/g, "") : "";

  const social = p.socialLinks.length
    ? `<nav class="portfolio-social-links" aria-label="${esc(ui.social)}">${p.socialLinks.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}<span aria-hidden="true">↗</span></a>`).join("")}</nav>`
    : "";
  const footerLinks = `<div class="footer-links">${p.email ? `<a class="portfolio-email-link" href="mailto:${esc(p.email)}">${esc(p.email)} <span class="contact-arrow">↗</span></a>` : ""}${p.phone ? `<a class="portfolio-email-link" href="${esc(phoneHref)}" target="_blank" rel="noopener noreferrer">${esc(p.phone)} <span class="contact-arrow">↗</span></a>` : ""}${social}</div>`;

  const projectCards = p.projects.length
    ? p.projects.map((project, index) => {
        const art = project.imageUrl ? `<img src="${esc(project.imageUrl)}" alt="${esc(project.title)}" loading="lazy" />` : `<span class="art-index">0${index + 1}</span><span class="art-shape">✳</span>`;
        const link = project.url ? `<a class="project-link" href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">${esc(ui.viewProject)} <span aria-hidden="true">↗</span></a>` : "";
        return `<article class="editorial-card"><div class="project-art art-${esc(project.color)}">${art}</div><div class="project-meta"><div><h3>${esc(project.title)}</h3><p>${esc(project.description)}</p>${project.role ? `<small class="project-role">${esc(project.role)}</small>` : ""}${link}</div>${project.year ? `<span>${esc(project.year)}</span>` : ""}</div></article>`;
      }).join("")
    : `<p class="empty-note">${esc(ui.empty)}</p>`;

  const credentials = [["experience", ui.experience, p.experience], ["education", ui.education, p.education]]
    .filter(([, , items]) => items.length)
    .map(([, title, items]) => `<div class="credential-section"><h2>${esc(title)}</h2>${items.map((item) => `<article class="credential-item"><div class="credential-heading"><h3>${esc(item.title)}</h3>${item.period ? `<span>${esc(item.period)}</span>` : ""}</div>${item.organization ? `<p class="credential-organization">${esc(item.organization)}</p>` : ""}${item.description ? `<p class="credential-description">${esc(item.description)}</p>` : ""}</article>`).join("")}</div>`)
    .join("");

  const skills = p.skills.length ? `<section class="editorial-bottom"><div><h2>${esc(ui.skillsTitle)}</h2></div><div class="skill-list">${p.skills.map((s) => `<span>${esc(s)}</span>`).join("")}</div></section>` : "";

  const html = `<!doctype html>
<html lang="${lang}" dir="${ui.dir}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}" />
<style>
${buildExportCss(cssText)}
</style>
</head>
<body>
<div class="portfolio portfolio-${id === "editorial" ? "editorial" : id}" dir="${ui.dir}" lang="${lang}">
<main id="top">
<section class="editorial-hero">
${p.availability ? `<p class="eyebrow">${esc(p.availability)}</p>` : ""}
${p.name ? `<h1 class="portfolio-name">${esc(p.name)}</h1>` : ""}
${p.title ? `<h2 class="portfolio-title">${esc(p.title)}</h2>` : ""}
${p.bio ? `<p class="hero-bio">${esc(p.bio)}</p>` : ""}
</section>
<section class="portfolio-section"><div class="section-heading"><h2>${esc(ui.works)}</h2><span>${p.projects.length} ${esc(ui.projects)}</span></div><div class="editorial-projects">${projectCards}</div></section>
<section class="portfolio-credentials">${credentials}</section>
${skills}
<footer class="portfolio-footer" id="portfolio-contact"><span>${esc(p.location || "")}</span>${footerLinks}</footer>
</main>
</div>
</body>
</html>
`;

  return [{ path: "index.html", content: html }];
}

/* -------------------------------------------------------------------------- */

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Keeps only the portfolio-related rules of the editor stylesheet so the exported
// site does not carry the editor UI styles (form, header, country picker...).
function buildExportCss(cssText) {
  const base = `*{box-sizing:border-box}body{margin:0;min-width:320px}button,input,textarea{font:inherit}a{color:inherit;text-decoration:none}\n`;
  if (!cssText) return base;
  const keep = /(\.portfolio|\.editorial|\.studio|\.grid-|\.project-|\.art-|\.skill-list|\.section-heading|\.credential|\.empty-note|\.eyebrow|\.footer-links|\.contact-|\.whatsapp-icon|\.email-icon|\.resume-link|\.text-link|:root)/;
  const imports = [];
  const out = [];
  let depth = 0;
  let paren = 0;
  let quote = "";
  let buffer = "";
  for (const char of cssText) {
    buffer += char;
    if (quote) {
      if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === "(") paren += 1;
    if (char === ")") paren -= 1;
    if (char === "{") depth += 1;
    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        const head = buffer.split("{")[0].trim();
        if (keep.test(head) || head.startsWith("@media") || head.startsWith("@font-face") || head.startsWith("@keyframes")) out.push(buffer.trim());
        buffer = "";
      }
    } else if (char === ";" && depth === 0 && paren === 0) {
      const statement = buffer.trim();
      if (statement.startsWith("@import")) imports.push(statement);
      buffer = "";
    }
  }
  return imports.join("\n") + (imports.length ? "\n" : "") + base + out.join("\n") + "\n";
}