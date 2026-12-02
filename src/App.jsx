import { useEffect, useState } from "react";
import PhoneInput from "react-phone-number-input";
import CountryPhoneInput, { getNationalFormat } from "./components/CountryPhoneInput.jsx";
import CountryCodePicker from "./components/CountryCodePicker.jsx";
import arabicPhoneLabels from "react-phone-number-input/locale/ar.json";
import englishPhoneLabels from "react-phone-number-input/locale/en.json";
import "react-phone-number-input/style.css";
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import PortfolioPreview from "./components/PortfolioPreview.jsx";
import ProjectImageUploadField from "./components/ProjectImageUploadField.jsx";
import ProfileExtrasEditor from "./components/ProfileExtrasEditor.jsx";
import PortfolioExportPanel, { exportPortfolioAsHtml, printPortfolioAsPdf } from "./components/PortfolioExportPanel.jsx";
import { defaultPortfolio, defaultPortfolioEnglish } from "./data/defaultPortfolio.js";
import { getTemplate, templates } from "./templateRegistry.js";
import { formatPortfolioForLanguage, portfolioCacheKey, translatePortfolio } from "./services/translatePortfolio.js";
import { getPortfolioAssetDataLength, MAX_LOCAL_ASSET_DATA_LENGTH, validatePortfolio } from "./services/validatePortfolio.js";
import { savePortfolioToBackend } from "./services/savePortfolio.js";
import { createPortfolioShareUrl, readSharedPortfolio } from "./services/sharePortfolio.js";
import { inferPhoneCountry, isValidPhoneForCountry } from "./services/phone.js";

const STORAGE_KEY = "portfolio-preview:v2";
const fieldKeys = [["name", "name", "text", true], ["title", "title", "text", true], ["bio", "bio", "textarea", true], ["email", "email", "email", true], ["phone", "phone", "tel", true], ["location", "location", "text", false], ["availability", "availability", "text", true]];
const phonePlaceholderFor = (country) => getNationalFormat(country);
const copy = {
  ar: {
    part: "الجزء الخامس · القوالب والمعاينة", preview: "معاينة الصفحة", customize: "مساحة التخصيص", headline: "خلّيها تحكي عنك.", live: "تتحدث مباشرة", info: "معلوماتك", name: "الاسم", title: "المسمى المهني", bio: "النبذة المهنية", email: "البريد الإلكتروني", location: "الموقع", availability: "حالة التوفر", phone: "رقم الهاتف", phoneInvalid: "أكمل الرقم كاملًا بصيغة الدولة المختارة.", optional: "اختياري", validationTitle: "راجع البيانات المطلوبة قبل الحفظ أو فتح المعاينة", save: "حفظ", saving: "جارٍ الحفظ...", saved: "تم حفظ البيانات على الخادم", savedLocally: "تم الحفظ على هذا الجهاز. أضف رابط الـAPI لإرسالها للخادم.", localSaveFailed: "تعذر الحفظ على هذا الجهاز.", serverSaveFailed: "تعذر إرسال البيانات للخادم. بياناتك ما زالت محفوظة على هذا الجهاز.", share: "انسخ رابط المعاينة", copied: "تم نسخ الرابط", shareTooLong: "البيانات كبيرة جدًا لمشاركتها كرابط. احذف الملفات المرفوعة أو اختصر النصوص والروابط.", shareFailed: "تعذر نسخ الرابط. انسخه من شريط العنوان بعد فتحه.", downloadHtml: "تحميل HTML", htmlDownloaded: "تم تحميل الملف", printPdf: "طباعة / PDF", examples: { name: "اكتب اسمك الكامل", title: "مثال: مطور واجهات أمامية", bio: "اكتب نبذة قصيرة عن خبرتك وما تقدمه.", email: "name@example.com", location: "المدينة، البلد", availability: "مثال: متاح للعمل الحر", phone: "10 1234 5678" }, skills: "مهاراتك", skillsHint: "أضف المهارات بالإنجليزية، وافصل بينها بفواصل عند إدخال أكثر من مهارة", skillsPlaceholder: "مثال: React, UI/UX, Figma", addSkill: "أضف المهارة", removeSkill: "حذف المهارة", projects: "مشاريعك", addProject: "＋ أضف مشروعًا", project: "مشروع", delete: "حذف ×", projectName: "اسم المشروع", projectDescription: "وصف مختصر", projectNameExample: "مثال: تطبيق لإدارة المهام", projectDescriptionExample: "اشرح المشكلة التي يحلها المشروع والنتيجة التي حققها.", projectLink: "رابط المشروع", projectImage: "صورة المشروع", optional: "اختياري", viewProject: "عرض المشروع", socialLinks: "روابطك الاجتماعية", addSocial: "＋ أضف رابطًا", platform: "اسم المنصة", profileUrl: "رابط الحساب", role: "دورك", roleExample: "مثال: تصميم واجهة المستخدم", year: "السنة", yearExample: "مثال: 2025", required: "مطلوب", template: "اختار القالب", fullPreview: "افتح المعاينة الكاملة", directPreview: "معاينة مباشرة", back: "العودة للمحرر", livePreview: "معاينة حية", writeHere: "اكتب هنا...", newProject: "مشروع جديد", newProjectDescription: "اكتب وصفًا مختصرًا للمشروع.", newRole: "دورك في المشروع", unknown: "اسمك هنا", translating: "جارٍ ترجمة المحتوى...", translateError: "تعذرت الترجمة. تحقق من الاتصال وحاول مجددًا.", templateNames: ["تحريري", "استوديو", "شبكي"], templateDescriptions: ["مساحات هادئة وتفاصيل أنيقة", "ألوان جريئة وشخصية مرحة", "تخطيط عصري واضح ومنظم"], languageButton: "English",
  },
  en: {
    part: "Part 5 · Templates & Live Preview", preview: "Preview page", customize: "Customize your portfolio", headline: "Make it feel like you.", live: "Live updates", info: "Your details", name: "Name", title: "Professional title", bio: "Professional summary", email: "Email", location: "Location", availability: "Availability", phone: "Phone", phoneInvalid: "Complete the full number in the selected country's format.", optional: "Optional", validationTitle: "Complete the required information before saving or previewing", save: "Save", saving: "Saving...", saved: "Portfolio saved to the server", savedLocally: "Saved on this device. Set the API URL to send it to your server.", localSaveFailed: "Could not save on this device.", serverSaveFailed: "Could not send data to the server. Your data is still saved on this device.", share: "Copy preview link", copied: "Link copied", shareTooLong: "This portfolio is too large to share as a link. Remove uploaded files or shorten text and URLs.", shareFailed: "Could not copy the link. Open it and copy it from the address bar.", downloadHtml: "Download HTML", htmlDownloaded: "HTML downloaded", printPdf: "Print / PDF", examples: { name: "Enter your full name", title: "e.g. Frontend Developer", bio: "Write a short summary of your experience and services.", email: "name@example.com", location: "City, Country", availability: "e.g. Available for freelance work", phone: "10 1234 5678" }, skills: "Your skills", skillsHint: "Enter skills in English, separated by commas", skillsPlaceholder: "e.g. React, UI/UX, Figma", addSkill: "Add skill", removeSkill: "Remove skill", projects: "Your projects", addProject: "＋ Add a project", project: "Project", delete: "Delete ×", projectName: "Project name", projectDescription: "Short description", projectNameExample: "e.g. Task management app", projectDescriptionExample: "Describe the problem it solves and the outcome it achieved.", projectLink: "Project link", projectImage: "Project image", optional: "Optional", viewProject: "View project", socialLinks: "Social links", addSocial: "＋ Add a link", platform: "Platform name", profileUrl: "Profile URL", role: "Your role", roleExample: "e.g. User interface design", year: "Year", yearExample: "e.g. 2025", required: "Required", template: "Choose a template", fullPreview: "Open full preview", directPreview: "Live preview", back: "Back", livePreview: "Live preview", writeHere: "Type here...", newProject: "New project", newProjectDescription: "Add a short project description.", newRole: "Your role in the project", unknown: "Your name", translating: "Translating content...", translateError: "Could not translate. Check your connection and try again.", templateNames: ["Editorial", "Studio", "Grid"], templateDescriptions: ["Quiet space and elegant details", "Bold colors and a playful feel", "A clear, modern layout"], languageButton: "العربية",
  },
};

function readSaved() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
}

function AppShell({ data, setData, selectedId, setSelectedId, language, setLanguage, sharedView }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isPreviewPage = location.pathname.startsWith("/preview/");
  const t = copy[language];
  const direction = language === "ar" ? "rtl" : "ltr";
  const [skillDraft, setSkillDraft] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState(false);
  const [validationIssues, setValidationIssues] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [phoneCountry, setPhoneCountry] = useState(() => inferPhoneCountry(data.phone) || "EG");
  const [translationCache, setTranslationCache] = useState({});
  const phoneInvalid = !isValidPhoneForCountry(data.phone, phoneCountry);
  useEffect(() => setSkillDraft(""), [data.skills, language]);
  const update = (key, value) => { setValidationIssues([]); setSaveStatus(""); setData((current) => ({ ...current, [key]: value })); };
  const addProject = () => update("projects", [...data.projects, { title: "", description: "", role: "", year: "", url: "", imageUrl: "", color: "lavender" }]);
  const updateProject = (index, key, value) => update("projects", data.projects.map((project, i) => i === index ? { ...project, [key]: value } : project));
  const removeProject = (index) => update("projects", data.projects.filter((_, i) => i !== index));
  const addSocialLink = () => update("socialLinks", [...data.socialLinks, { label: "", url: "" }]);
  const updateSocialLink = (index, key, value) => update("socialLinks", data.socialLinks.map((link, i) => i === index ? { ...link, [key]: value } : link));
  const removeSocialLink = (index) => update("socialLinks", data.socialLinks.filter((_, i) => i !== index));
  const addSkills = () => {
    const additions = skillDraft.split(",").map((item) => item.trim()).filter(Boolean);
    if (!additions.length) return;
    const formatted = additions.map((skill) => skill.toLocaleUpperCase("en"));
    update("skills", [...data.skills, ...formatted.filter((skill) => !data.skills.some((existing) => existing.toLocaleLowerCase() === skill.toLocaleLowerCase()))]);
    setSkillDraft("");
  };
  const removeSkill = (index) => update("skills", data.skills.filter((_, current) => current !== index));
  const reportValidationIssues = (issues) => {
    setValidationIssues(issues);
    if (issues.length) {
      window.requestAnimationFrame(() => {
        document.querySelector(".validation-summary")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  };
  const handleImportBackup = (imported) => {
    setValidationIssues([]);
    setSaveStatus("");
    const nextProjects = imported.data.projects.length ? imported.data.projects : defaultPortfolio.projects;
    const formatted = formatPortfolioForLanguage({ ...imported.data, projects: nextProjects }, imported.language);
    setData(formatted);
    setSelectedId(imported.templateId);
    setLanguage(imported.language);
    setPhoneCountry(inferPhoneCountry(formatted.phone) || "EG");
  };
  const openPreview = (id = selectedId) => {
    const issues = validatePortfolio(data, language, phoneCountry);
    if (issues.length) {
      setValidationIssues(issues);
      document.querySelector(".validation-summary")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setValidationIssues([]);
    setSelectedId(id);
    navigate(`/preview/${id}`);
  };
  const savePortfolio = async () => {
    if (isSaving || isTranslating) return;
    const issues = validatePortfolio(data, language, phoneCountry);
    if (issues.length) {
      setValidationIssues(issues);
      setSaveStatus("");
      document.querySelector(".validation-summary")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setValidationIssues([]);
    setSaveStatus("");
    setIsSaving(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, templateId: selectedId, language }));
    } catch (error) {
      console.error("Local portfolio save failed:", error);
      setSaveStatus(t.localSaveFailed);
      setIsSaving(false);
      return;
    }
    try {
      const result = await savePortfolioToBackend({ data, templateId: selectedId, language });
      setSaveStatus(result.savedToBackend ? t.saved : t.savedLocally);
    } catch (error) {
      console.error("Portfolio save failed:", error);
      setSaveStatus(t.serverSaveFailed);
    } finally {
      setIsSaving(false);
    }
  };
  const changeLanguage = async () => {
    if (isTranslating) return;
    setSaveStatus("");
    const source = language;
    const target = source === "ar" ? "en" : "ar";
    const key = portfolioCacheKey(data, source, target);
    setIsTranslating(true);
    setTranslationError(false);
    try {
      const translated = formatPortfolioForLanguage(translationCache[key] ?? await translatePortfolio(data, source, target), target);
      setData(translated);
      setTranslationCache((cache) => ({
        ...cache,
        [key]: translated,
        [portfolioCacheKey(translated, target, source)]: data,
      }));
      setLanguage(target);
    } catch (error) {
      console.error("Portfolio translation failed:", error);
      setTranslationError(true);
    } finally {
      setIsTranslating(false);
    }
  };

  return <div className={`app-shell${sharedView ? " app-shell-shared" : ""}`} dir={direction} lang={language} aria-busy={isTranslating}>{!sharedView && <header className="app-header"><Link to="/" className="app-brand"><span className="brand-mark">P</span><span>Portfolio<span className="brand-light">Genie</span></span></Link><div className="header-actions">{translationError && <span className="translation-error" role="status">{t.translateError}</span>}<button className="language-toggle" onClick={changeLanguage} disabled={isTranslating}>{isTranslating ? t.translating : t.languageButton}</button>{!isPreviewPage && <button className="button button-dark header-preview" onClick={() => openPreview()}>{t.preview} ↗</button>}</div></header>}
    <Routes><Route path="/" element={<div className="workspace"><aside className="editor-panel"><div className="editor-heading"><div><span className="eyebrow">{t.customize}</span><h1>{t.headline}</h1></div><span className="live-indicator"><i /> {t.live}</span></div>{validationIssues.length > 0 && <div className="validation-summary" role="alert" aria-live="assertive"><strong>{t.validationTitle}</strong><ul>{validationIssues.map((issue, index) => <li key={`${index}-${issue}`}>{issue}</li>)}</ul></div>}
      <section className="editor-section"><div className="editor-section-title"><span>01</span><h2>{t.info}</h2></div><div className="form-grid">{fieldKeys.map(([key, labelKey, type, isRequired]) => <label className={`field ${key === "bio" ? "field-wide" : ""}`} key={key}><span>{t[labelKey]}{isRequired ? !String(data[key] || "").trim() && <b className="required-marker">{t.required}</b> : <small className="optional-label"> · {t.optional}</small>}</span>{type === "textarea" ? <textarea required={isRequired} disabled={isTranslating} value={data[key]} onChange={(event) => update(key, event.target.value)} rows="3" placeholder={t.examples[key]} /> : key === "phone" ? <><PhoneInput international={false} defaultCountry="EG" limitMaxLength inputComponent={CountryPhoneInput} numberInputProps={{ displayCountry: phoneCountry }} countrySelectComponent={CountryCodePicker} countrySelectProps={{ language, onCountryChange: setPhoneCountry }} labels={language === "ar" ? arabicPhoneLabels : englishPhoneLabels} disabled={isTranslating} value={data.phone || undefined} onChange={(value) => update("phone", value || "")} placeholder={phonePlaceholderFor(phoneCountry)} aria-invalid={phoneInvalid} />{phoneInvalid && <small className="phone-validation-error" role="alert">{t.phoneInvalid}</small>}</> : <input required={isRequired} disabled={isTranslating} type={type} value={data[key]} onChange={(event) => update(key, event.target.value)} placeholder={t.examples[key]} />}</label>)}</div></section>
      <ProfileExtrasEditor data={data} update={update} language={language} disabled={isTranslating} />
      <section className="editor-section"><div className="editor-section-title"><span>02</span><h2>{t.skills}</h2></div><div className="field"><label htmlFor="skill-input">{t.skillsHint}<small className="optional-label"> · {t.optional}</small></label><div className="skill-entry-row"><input id="skill-input" disabled={isTranslating} value={skillDraft} onChange={(event) => setSkillDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addSkills(); } }} placeholder={t.skillsPlaceholder} /><button type="button" className="skill-add-button" onClick={addSkills} disabled={isTranslating || !skillDraft.trim()}>{t.addSkill}</button></div></div><div className="skill-chip-list">{data.skills.map((skill, index) => <span className="skill-chip" key={`${index}-${skill}`}>{skill}<button type="button" aria-label={`${t.removeSkill}: ${skill}`} onClick={() => removeSkill(index)} disabled={isTranslating}>×</button></span>)}</div></section>
      <section className="editor-section"><div className="editor-section-title project-title-row"><span>03</span><h2>{t.projects}{!data.projects.length && <b className="required-marker">{t.required}</b>}</h2><button className="add-button" onClick={addProject} disabled={isTranslating}>{t.addProject}</button></div>{data.projects.map((project, index) => <div className="project-editor" key={index}><div className="project-editor-top"><span>{t.project} {String(index + 1).padStart(2, "0")}</span><button aria-label={t.delete} onClick={() => removeProject(index)} disabled={isTranslating}>{t.delete}</button></div><label className="field"><span>{t.projectName}{!project.title.trim() && <b className="required-marker">{t.required}</b>}</span><input required disabled={isTranslating} placeholder={t.projectNameExample} value={project.title} onChange={(event) => updateProject(index, "title", event.target.value)} /></label><label className="field"><span>{t.projectDescription}{!project.description.trim() && <b className="required-marker">{t.required}</b>}</span><textarea required disabled={isTranslating} placeholder={t.projectDescriptionExample} value={project.description} onChange={(event) => updateProject(index, "description", event.target.value)} rows="2" /></label><div className="form-grid"><label className="field"><span>{t.role}{!project.role.trim() && <b className="required-marker">{t.required}</b>}</span><input required disabled={isTranslating} placeholder={t.roleExample} value={project.role} onChange={(event) => updateProject(index, "role", event.target.value)} /></label><label className="field"><span>{t.year}{!project.year.trim() && <b className="required-marker">{t.required}</b>}</span><input required disabled={isTranslating} placeholder={t.yearExample} value={project.year} onChange={(event) => updateProject(index, "year", event.target.value)} /></label></div><div className="form-grid project-link-fields"><label className="field"><span>{t.projectLink}{!project.url.trim() && <b className="required-marker">{t.required}</b>}</span><input type="url" required disabled={isTranslating} value={project.url} onChange={(event) => updateProject(index, "url", event.target.value)} placeholder="https://example.com/project" /></label><label className="field upload-field"><span>{t.projectImage}<small className="optional-label"> · {t.optional}</small></span><ProjectImageUploadField value={project.imageUrl} onChange={(value) => updateProject(index, "imageUrl", value)} disabled={isTranslating} language={language} /></label></div></div>)}</section>
      <section className="editor-section"><div className="editor-section-title project-title-row"><span>04</span><h2>{t.socialLinks}</h2><button className="add-button" onClick={addSocialLink} disabled={isTranslating}>{t.addSocial}</button></div>{data.socialLinks.map((link, index) => { const hasLinkData = Boolean(link.label.trim() || link.url.trim()); return <div className="project-editor social-link-editor" key={index}><div className="project-editor-top"><span>{t.socialLinks} {String(index + 1).padStart(2, "0")}</span><button aria-label={t.delete} onClick={() => removeSocialLink(index)} disabled={isTranslating}>{t.delete}</button></div><div className="form-grid"><label className="field"><span>{t.platform}{hasLinkData ? !link.label.trim() && <b className="required-marker">{t.required}</b> : <small className="optional-label"> · {t.optional}</small>}</span><input required={Boolean(link.url.trim())} value={link.label} onChange={(event) => updateSocialLink(index, "label", event.target.value)} placeholder="LinkedIn" disabled={isTranslating} /></label><label className="field"><span>{t.profileUrl}{hasLinkData ? !link.url.trim() && <b className="required-marker">{t.required}</b> : <small className="optional-label"> · {t.optional}</small>}</span><input type="url" required={Boolean(link.label.trim())} value={link.url} onChange={(event) => updateSocialLink(index, "url", event.target.value)} placeholder="https://example.com/your-profile" disabled={isTranslating} /></label></div></div>; })}</section><section className="editor-section template-section"><div className="editor-section-title"><span>05</span><h2>{t.template}</h2></div><div className="template-options">{templates.map((template, index) => <button className={`template-option ${selectedId === template.id ? "is-selected" : ""}`} key={template.id} onClick={() => setSelectedId(template.id)} aria-pressed={selectedId === template.id}><span className={`template-thumb thumb-${index + 1}`}><i /><i /><i /></span><span className="template-option-copy"><strong>{t.templateNames[index]}</strong><small>{t.templateDescriptions[index]}</small></span><span className="radio-dot" /></button>)}</div></section>
      <PortfolioExportPanel data={data} templateId={selectedId} language={language} phoneCountry={phoneCountry} disabled={isSaving || isTranslating} onValidationIssues={reportValidationIssues} onImportBackup={handleImportBackup} />
      <div className="editor-actions"><button className="button button-save" onClick={savePortfolio} disabled={isSaving || isTranslating}>{isSaving ? t.saving : t.save}</button><button className="button button-dark editor-preview" onClick={() => openPreview()}>{t.fullPreview} <span>↗</span></button>{saveStatus && <small className={`save-status${[t.localSaveFailed, t.serverSaveFailed].includes(saveStatus) ? " is-error" : ""}`} role="status">{saveStatus}</small>}</div>
    </aside><section className="preview-panel"><div className="preview-toolbar"><div className="browser-dots"><i /><i /><i /></div><span>{t.directPreview}</span><span className="preview-template-name">{t.templateNames[templates.findIndex((item) => item.id === selectedId)] || t.templateNames[0]}</span></div><div className="preview-canvas"><PortfolioPreview data={data} templateId={selectedId} language={language} /></div></section></div>} />
      <Route path="/preview/:templateId" element={<FullPreview data={data} selectedId={selectedId} setSelectedId={setSelectedId} language={language} sharedView={sharedView} />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>
  </div>;
}

function FullPreview({ data, selectedId, setSelectedId, language, sharedView = false }) {
  const { templateId } = useParams();
  const template = getTemplate(templateId);
  const t = copy[language];
  const [shareStatus, setShareStatus] = useState("");
  const [downloadStatus, setDownloadStatus] = useState("");
  useEffect(() => { if (template.id !== selectedId) setSelectedId(template.id); }, [template.id, selectedId, setSelectedId]);
  useEffect(() => { setShareStatus(""); setDownloadStatus(""); }, [template.id]);
  useEffect(() => {
    if (!shareStatus) return undefined;
    const timeout = window.setTimeout(() => setShareStatus(""), 1800);
    return () => window.clearTimeout(timeout);
  }, [shareStatus]);
  useEffect(() => {
    if (!downloadStatus) return undefined;
    const timeout = window.setTimeout(() => setDownloadStatus(""), 1800);
    return () => window.clearTimeout(timeout);
  }, [downloadStatus]);
  const share = async () => {
    const url = createPortfolioShareUrl(data, template.id, language);
    if (!url) { setShareStatus(t.shareTooLong); return; }
    try { await navigator.clipboard.writeText(url); setShareStatus(t.copied); }
    catch { setShareStatus(t.shareFailed); }
  };
  const downloadHtml = () => {
    exportPortfolioAsHtml({ data, templateId: template.id, language });
    setDownloadStatus(t.htmlDownloaded);
  };
  return <div className={`full-preview${sharedView ? " full-preview-shared" : ""}`} dir={language === "ar" ? "rtl" : "ltr"} lang={language}>{!sharedView && <header className="full-preview-bar"><Link className="back-link" to="/">{language === "ar" ? "←" : "→"} {t.back}</Link><div className="full-template-switch">{templates.map((item, index) => <Link key={item.id} className={item.id === template.id ? "active" : ""} to={`/preview/${item.id}`}>{t.templateNames[index]}</Link>)}</div><div className="preview-actions"><span className="live-indicator"><i /> {t.livePreview}</span><button className="share-button" onClick={downloadHtml}>{downloadStatus || t.downloadHtml}</button><button className="share-button" onClick={printPortfolioAsPdf}>{t.printPdf}</button><button className="share-button" onClick={share}>{shareStatus || t.share}</button></div></header>}<div className="full-preview-canvas"><PortfolioPreview data={data} templateId={template.id} language={language} /></div></div>;
}

export default function App() {
  const [saved] = useState(readSaved);
  const [shared] = useState(readSharedPortfolio);
  const [language, setLanguage] = useState(() => shared?.language ?? (saved.language === "en" ? "en" : "ar"));
  const [data, setData] = useState(() => formatPortfolioForLanguage(
    shared?.data ? { ...defaultPortfolio, ...shared.data } : (saved.data
      ? { ...(saved.language === "en" ? defaultPortfolioEnglish : defaultPortfolio), ...saved.data }
      : saved.localizedData
        ? { ...(saved.language === "en" ? defaultPortfolioEnglish : defaultPortfolio), ...saved.localizedData[saved.language] }
        : saved.language === "en" ? defaultPortfolioEnglish : defaultPortfolio),
    shared?.language ?? (saved.language === "en" ? "en" : "ar"),
  ));
  const [selectedId, setSelectedId] = useState(() => shared?.templateId || saved.templateId || templates[0].id);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.title = data.name?.trim()
      ? `${data.name.trim()} — ${data.title?.trim() || (language === "ar" ? "معرض أعمال" : "Portfolio")}`
      : "PortfolioGenie";
    const description = (data.bio?.trim() || (language === "ar" ? "أنشئ وعاين معرض أعمالك." : "Build and preview your portfolio.")).slice(0, 160);
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    if (getPortfolioAssetDataLength(data) <= MAX_LOCAL_ASSET_DATA_LENGTH) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, templateId: selectedId, language })); } catch { /* Storage can be unavailable in private or embedded contexts. */ }
    }
  }, [data, selectedId, language]);
  return <AppShell data={data} setData={setData} selectedId={selectedId} setSelectedId={setSelectedId} language={language} setLanguage={setLanguage} sharedView={Boolean(shared)} />;
}
