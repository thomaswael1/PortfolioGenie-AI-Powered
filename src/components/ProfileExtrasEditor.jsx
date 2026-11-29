import { useRef, useState } from "react";
import { readProfileImage, readResumeFile } from "../services/profileUploads.js";

export default function ProfileExtrasEditor({ data, update, language = "ar", disabled = false }) {
  const en = language === "en";
  const [uploadErrors, setUploadErrors] = useState({});
  const photoInputRef = useRef(null);
  const labels = en
    ? { photo: "Profile photo", resume: "Résumé", invalidImage: "Choose a JPG, PNG, or WebP image.", imageTooLarge: "Image must be 8 MB or smaller.", invalidResume: "Choose a PDF file.", resumeTooLarge: "PDF must be 1 MB or smaller.", uploadFailed: "Could not read this file. Try another one.", removePhoto: "Remove photo", optional: "Optional", required: "Required", experience: "Work experience", education: "Education", add: "＋ Add entry", title: "Role or qualification", organization: "Company or institution", period: "Period", description: "Short description", remove: "Remove" }
    : { photo: "الصورة الشخصية", resume: "السيرة الذاتية", invalidImage: "اختر صورة بصيغة JPG أو PNG أو WebP.", imageTooLarge: "يجب ألا يتجاوز حجم الصورة 8 ميجابايت.", invalidResume: "اختر ملفًا بصيغة PDF.", resumeTooLarge: "يجب ألا يتجاوز حجم ملف PDF ميجابايت واحدًا.", uploadFailed: "تعذرت قراءة الملف. جرّب ملفًا آخر.", removePhoto: "إزالة الصورة", optional: "اختياري", required: "مطلوب", experience: "الخبرة المهنية", education: "التعليم", add: "＋ أضف بندًا", title: "المسمى أو الشهادة", organization: "الشركة أو المؤسسة", period: "الفترة", description: "وصف مختصر", remove: "حذف" };
  const setEntry = (key, index, field, value) => update(key, data[key].map((item, i) => i === index ? { ...item, [field]: value } : item));
  const handleUpload = async (key, file) => {
    setUploadErrors((current) => ({ ...current, [key]: "" }));
    if (!file) return;
    try {
      update(key, key === "profileImageUrl" ? await readProfileImage(file) : await readResumeFile(file));
    } catch (error) {
      const messages = { "invalid-image-type": labels.invalidImage, "image-too-large": labels.imageTooLarge, "image-output-too-large": labels.imageTooLarge, "invalid-resume-type": labels.invalidResume, "resume-too-large": labels.resumeTooLarge };
      setUploadErrors((current) => ({ ...current, [key]: messages[error.message] || labels.uploadFailed }));
    }
  };
  const removePhoto = () => {
    update("profileImageUrl", "");
    if (photoInputRef.current) photoInputRef.current.value = "";
  };
  return <>
    <section className="editor-section"><div className="form-grid"><label className="field upload-field"><span>{labels.photo}<small className="optional-label"> · {labels.optional}</small></span><input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" aria-required="false" onChange={(event) => handleUpload("profileImageUrl", event.target.files?.[0])} disabled={disabled} />{data.profileImageUrl && <button type="button" className="remove-project-image" onClick={removePhoto} disabled={disabled}>{labels.removePhoto} ×</button>}{uploadErrors.profileImageUrl && <small className="phone-validation-error" role="alert">{uploadErrors.profileImageUrl}</small>}</label><label className="field upload-field"><span>{labels.resume}{!data.resumeUrl && <b className="required-marker">{labels.required}</b>}</span><input type="file" accept="application/pdf,.pdf" aria-required="true" onChange={(event) => handleUpload("resumeUrl", event.target.files?.[0])} disabled={disabled} />{uploadErrors.resumeUrl && <small className="phone-validation-error" role="alert">{uploadErrors.resumeUrl}</small>}</label></div></section>
    {[['experience', labels.experience], ['education', labels.education]].map(([key, title]) => <section className="editor-section" key={key}><div className="editor-section-title project-title-row"><h2>{title}{data[key].length === 0 && <b className="required-marker"> · {labels.required}</b>}</h2><button className="add-button" disabled={disabled} onClick={() => update(key, [...data[key], { title: "", organization: "", period: "", description: "" }])}>{labels.add}</button></div>{data[key].map((item, index) => <div className="project-editor" key={`${key}-${index}`}><div className="project-editor-top"><span>{title} {index + 1}</span><button disabled={disabled} onClick={() => update(key, data[key].filter((_, i) => i !== index))}>{labels.remove} ×</button></div><div className="form-grid">{[['title', labels.title], ['organization', labels.organization], ['period', labels.period], ['description', labels.description]].map(([field, label]) => { const isRequired = field !== "description"; return <label className="field" key={field}><span>{label}{isRequired ? !String(item[field] || "").trim() && <b className="required-marker">{labels.required}</b> : <small className="optional-label"> · {labels.optional}</small>}</span><input required={isRequired} value={item[field]} onChange={(e) => setEntry(key, index, field, e.target.value)} placeholder={label} disabled={disabled} /></label>; })}</div></div>)}</section>)}
  </>;
}
