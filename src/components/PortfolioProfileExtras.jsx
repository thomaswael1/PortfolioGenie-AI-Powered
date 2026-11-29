import { useEffect, useState } from "react";

export function PortfolioPortrait({ src, name, resumeUrl, language = "ar" }) {
  const [resumeHref, setResumeHref] = useState(resumeUrl || "");
  useEffect(() => {
    if (!resumeUrl?.startsWith("data:application/pdf;base64,")) {
      setResumeHref(resumeUrl || "");
      return undefined;
    }
    try {
      const binary = atob(resumeUrl.slice(resumeUrl.indexOf(",") + 1));
      const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
      const objectUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      setResumeHref(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } catch {
      setResumeHref("");
      return undefined;
    }
  }, [resumeUrl]);

  return <div className="portfolio-profile-extras">
    {src && <img className="portfolio-portrait" src={src} alt={name || (language === "en" ? "Profile portrait" : "الصورة الشخصية")} loading="lazy" decoding="async" />}
    {resumeHref && <a className="resume-link" href={resumeHref} target="_blank" rel="noopener noreferrer">{language === "en" ? "View résumé" : "عرض السيرة الذاتية"} <span aria-hidden="true">↗</span></a>}
  </div>;
}
