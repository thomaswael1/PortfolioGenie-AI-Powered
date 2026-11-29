import { normalizePortfolio } from "../data/defaultPortfolio.js";
import PortfolioSocialLinks from "../components/PortfolioSocialLinks.jsx";
import PortfolioCredentials from "../components/PortfolioCredentials.jsx";
import { PortfolioPortrait } from "../components/PortfolioProfileExtras.jsx";
import ProjectImage from "../components/ProjectImage.jsx";
import WhatsAppLink from "../components/WhatsAppLink.jsx";
import PortfolioEmailLink from "../components/PortfolioEmailLink.jsx";
import { scrollToPortfolioContact } from "../services/scrollToPortfolioContact.js";

export default function TemplateOne({ data, language = "ar" }) {
  const p = normalizePortfolio(data, language);
  const en = language === "en";
  const ui = en
    ? { talk: "Let's talk", works: "Selected work", projects: "projects", viewProject: "View project", empty: "Your projects will appear here." }
    : { talk: "لنتحدث", works: "أعمال مختارة", projects: "مشاريع", viewProject: "عرض المشروع", empty: "ستظهر مشاريعك هنا عند إضافتها." };

  return <div className="portfolio portfolio-editorial" dir={en ? "ltr" : "rtl"} lang={language}>
    {(p.profileImageUrl || p.resumeUrl) && <header className="editorial-nav"><PortfolioPortrait src={p.profileImageUrl} name={p.name} resumeUrl={p.resumeUrl} language={language} /></header>}
    <main id="top">
      <section className="editorial-hero">
        {p.availability && <p className="eyebrow">{p.availability}</p>}
        {p.name && <h1 className="portfolio-name">{p.name}</h1>}
        {p.title && <h2 className="portfolio-title">{p.title}</h2>}
        {p.bio && <p className="hero-bio">{p.bio}</p>}
        {(p.email || p.phone) && <a className="text-link portfolio-contact-link" href="#portfolio-contact" onClick={scrollToPortfolioContact}>{ui.talk} <span aria-hidden="true">↓</span></a>}
      </section>
      <section className="portfolio-section" aria-labelledby="editorial-work-heading"><div className="section-heading"><h2 id="editorial-work-heading">01 / {ui.works}</h2><span>{String(p.projects.length).padStart(2, "0")} {ui.projects}</span></div><div className="editorial-projects">{p.projects.length ? p.projects.map((project, index) => <article className="editorial-card" key={`${project.title}-${index}`}><div className={`project-art art-${project.color}`}><ProjectImage src={project.imageUrl} alt={project.title} loading="lazy" decoding="async" fallback={<><span className="art-index">0{index + 1}</span><span className="art-shape">✳</span></>} /></div><div className="project-meta"><div><h3>{project.title}</h3><p>{project.description}</p>{project.role && <small className="project-role">{project.role}</small>}{project.url && <a className="project-link" href={project.url} target="_blank" rel="noopener noreferrer">{ui.viewProject} <span aria-hidden="true">↗</span></a>}</div>{project.year && <span>{project.year}</span>}</div></article>) : <p className="empty-note">{ui.empty}</p>}</div></section>
      <PortfolioCredentials experience={p.experience} education={p.education} language={language} />
      {p.skills.length > 0 && <section className="editorial-bottom editorial-skills" aria-labelledby="editorial-skills-heading"><div><span className="eyebrow">02 / {en ? "What I work with" : "أدوات ومهارات"}</span><h2 id="editorial-skills-heading">{en ? "My skills" : "مهاراتي"}</h2></div><div><div className="skill-list">{p.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div></section>}
      <footer className="portfolio-footer" id="portfolio-contact"><span>{p.location || ""}</span><div className="footer-links"><PortfolioEmailLink email={p.email} language={language} className="portfolio-email-link" />{p.phone && <WhatsAppLink phone={p.phone} language={language} className="portfolio-email-link" showIcon>{p.phone} <span className="contact-arrow" aria-hidden="true">↗</span></WhatsAppLink>}<PortfolioSocialLinks links={p.socialLinks} language={language} /></div></footer>
    </main>
  </div>;
}
