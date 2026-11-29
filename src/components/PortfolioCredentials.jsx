export default function PortfolioCredentials({ experience = [], education = [], language = "ar", idPrefix = "", id }) {
  const en = language === "en";
  const sections = [
    { key: "experience", title: en ? "Experience" : "الخبرة المهنية", items: experience },
    { key: "education", title: en ? "Education" : "التعليم", items: education },
  ].filter((section) => section.items.length);

  if (!sections.length) return null;
  return <section className="portfolio-credentials" id={id} aria-label={en ? "Experience and education" : "الخبرة والتعليم"}>
    {sections.map((section) => <div className="credential-section" id={idPrefix ? `${idPrefix}-${section.key}` : undefined} key={section.key}>
      <h2>{section.title}</h2>
      <div className="credential-list">{section.items.map((item, index) => <article className="credential-item" key={`${item.title}-${index}`}>
        <div className="credential-heading"><h3>{item.title}</h3>{item.period && <span>{item.period}</span>}</div>
        {item.organization && <p className="credential-organization">{item.organization}</p>}
        {item.description && <p className="credential-description">{item.description}</p>}
      </article>)}</div>
    </div>)}
  </section>;
}
