import { normalizePortfolio } from "../data/defaultPortfolio.js";
import PortfolioSocialLinks from "../components/PortfolioSocialLinks.jsx";
import PortfolioCredentials from "../components/PortfolioCredentials.jsx";
import { PortfolioPortrait } from "../components/PortfolioProfileExtras.jsx";
import ProjectImage from "../components/ProjectImage.jsx";
import WhatsAppLink from "../components/WhatsAppLink.jsx";
import PortfolioEmailLink from "../components/PortfolioEmailLink.jsx";
import { scrollToPortfolioContact } from "../services/scrollToPortfolioContact.js";

export default function TemplateThree({ data, language = "ar" }) {
  const p = normalizePortfolio(data, language);
  const en = language === "en";
  const ui = en
    ? { name: "Your name", brand: "Portfolio", start: "Let's work together", welcome: "Welcome", title: "Add your professional title", bio: "Add a short introduction about yourself.", motion: ["IDEAS", "IN MOTION"], work: "Selected work", count: "projects", skills: "Tools & skills", addSkills: "Add your skills", empty: "Your projects will appear here.", viewProject: "View project", email: "Email address", location: "Location" }
    : { name: "اسمك هنا", brand: "معرض الأعمال", start: "لنعمل معًا", welcome: "مرحبًا", title: "أضف المسمى المهني", bio: "أضف نبذة قصيرة عنك.", motion: ["أفكار", "تتحرك"], work: "أعمالي — مشاريع مختارة", count: "أعمال", skills: "أدواتي ومهاراتي", addSkills: "أضف مهاراتك", empty: "ستظهر مشاريعك هنا عند إضافتها.", viewProject: "عرض المشروع", email: "البريد الإلكتروني", location: "الموقع" };

  return (
    <div className="portfolio portfolio-grid" dir={en ? "ltr" : "rtl"} lang={language}>
      <header className="grid-nav">
        <a className="grid-wordmark" href="#top" aria-label={en ? "Back to top" : "العودة للأعلى"}>{ui.brand}</a>
        {(p.profileImageUrl || p.resumeUrl) && <PortfolioPortrait src={p.profileImageUrl} name={p.name} resumeUrl={p.resumeUrl} language={language} />}
        {(p.email || p.phone) && <a className="portfolio-contact-link" href="#portfolio-contact" onClick={scrollToPortfolioContact}>{ui.start} <span aria-hidden="true">↓</span></a>}
      </header>
      <main id="top">
        <section className="grid-hero">
          <div className="grid-hero-copy">{p.availability && <p className="eyebrow">{p.availability}</p>}{p.name && <h1 className="portfolio-name">{p.name}</h1>}{p.title && <h2 className="portfolio-title">{p.title}</h2>}{p.bio && <p className="grid-bio">{p.bio}</p>}</div>
          <div className="grid-hero-art"><span>✳</span><small className="grid-art-caption"><span>{ui.motion[0]}</span><span>{ui.motion[1]}</span></small></div>
        </section>
        <section className="grid-project-section" id="grid-project-section">
          <div className="section-heading"><h2>{ui.work}</h2><span>{p.projects.length} {ui.count}</span></div>
          <div className="grid-projects">
            {p.projects.length ? p.projects.map((project, index) => (
              <article className={`grid-project-card art-${project.color}`} key={`${project.title}-${index}`}>
                <div className="grid-project-art"><ProjectImage src={project.imageUrl} alt={project.title} loading="lazy" decoding="async" fallback={<><span>0{index + 1}</span><b>{index % 2 ? "◌" : "✳"}</b></>} /></div>
                <div className="grid-project-details"><div><h3>{project.title}</h3><p>{project.description}</p>{project.role && <small className="project-role">{project.role}</small>}{project.url && <a className="project-link" href={project.url} target="_blank" rel="noopener noreferrer">{ui.viewProject} <span aria-hidden="true">↗</span></a>}</div>{project.year && <span>{project.year} ↗</span>}</div>
              </article>
            )) : <p className="empty-note">{ui.empty}</p>}
          </div>
        </section>
        <PortfolioCredentials experience={p.experience} education={p.education} language={language} />
        {p.skills.length > 0 && <section className="grid-skills"><h2 className="eyebrow">{ui.skills}</h2><div className="skill-list">{p.skills.map((skill) => <span key={skill}>{skill} ↗</span>)}</div></section>}
      </main>
      <footer className="portfolio-footer" id="portfolio-contact"><span>{p.name || ""} · {new Date().getFullYear()}</span><div className="footer-links"><PortfolioEmailLink email={p.email} language={language} className="portfolio-email-link" />{p.phone && <WhatsAppLink phone={p.phone} language={language} className="portfolio-email-link" showIcon>{p.phone} <span className="contact-arrow" aria-hidden="true">↗</span></WhatsAppLink>}<PortfolioSocialLinks links={p.socialLinks} language={language} /></div></footer>
    </div>
  );
}
