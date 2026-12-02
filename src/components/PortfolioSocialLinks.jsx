export default function PortfolioSocialLinks({ links = [], language = "ar" }) {
  if (!links.length) return null;
  return <nav className="portfolio-social-links" aria-label={language === "en" ? "Social profiles" : "الحسابات الاجتماعية"}>
    {links.map((link, index) => <a key={`${link.label}-${index}`} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<span aria-hidden="true">↗</span></a>)}
  </nav>;
}
