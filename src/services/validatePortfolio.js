import { isValidPhoneForCountry } from "./phone.js";

const webUrlIsValid = (value) => {
  if (!value?.trim()) return true;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

const dataAssetIsValid = (value, pattern, maxLength) => typeof value === "string" && value.length <= maxLength && pattern.test(value);
// Keep embedded uploads below the usual browser storage quota, including JSON overhead.
export const MAX_LOCAL_ASSET_DATA_LENGTH = 1_800_000;

export function getPortfolioAssetDataLength(data) {
  return [data.profileImageUrl, data.resumeUrl, ...(data.projects || []).map((project) => project.imageUrl)]
    .filter((value) => typeof value === "string" && value.startsWith("data:"))
    .reduce((total, value) => total + value.length, 0);
}

export function validatePortfolio(data, language = "ar", phoneCountry = "EG") {
  const en = language === "en";
  const labels = en
    ? { name: "Name", title: "Professional title", bio: "Professional summary", phone: "Phone number", email: "Email address", availability: "Availability", photo: "Profile photo", resume: "Résumé", projects: "Projects", projectName: "project name", projectDescription: "project description", projectRole: "your role", projectYear: "year", projectUrl: "project link", experience: "Work experience", education: "Education", entryTitle: "title or qualification", organization: "company or institution", period: "period", links: "Links must start with http:// or https://", invalidEmail: "Enter a valid email address.", invalidPhone: "Enter an international number with +country code and 7–15 digits." }
    : { name: "الاسم", title: "المسمى المهني", bio: "النبذة المهنية", phone: "رقم الهاتف", email: "البريد الإلكتروني", availability: "حالة التوفر", photo: "الصورة الشخصية", resume: "السيرة الذاتية", projects: "المشاريع", projectName: "اسم المشروع", projectDescription: "وصف المشروع", projectRole: "دورك في المشروع", projectYear: "السنة", projectUrl: "رابط المشروع", experience: "الخبرة المهنية", education: "التعليم", entryTitle: "المسمى أو الشهادة", organization: "الشركة أو المؤسسة", period: "الفترة", links: "يجب أن يبدأ الرابط بـ http:// أو https://", invalidEmail: "أدخل بريدًا إلكترونيًا صحيحًا.", invalidPhone: "اكتب الرقم بصيغة دولية تشمل + ومفتاح الدولة، من 7 إلى 15 رقمًا." };
  const issues = [];
  if (getPortfolioAssetDataLength(data) > MAX_LOCAL_ASSET_DATA_LENGTH) {
    issues.push(en
      ? "Uploaded files are too large to save safely in this browser. Reduce or remove some files."
      : "حجم الملفات المرفوعة أكبر من سعة الحفظ الآمن في المتصفح. قلّل حجم بعض الملفات أو احذفها.");
  }
  for (const field of ["name", "title", "bio", "email", "phone", "availability", "resumeUrl"]) {
    if (!String(data[field] || "").trim()) issues.push(`${labels[field]}: ${en ? "This field is required." : "هذا الحقل مطلوب."}`);
  }
  if (data.phone?.trim() && !isValidPhoneForCountry(data.phone, phoneCountry)) issues.push(labels.invalidPhone);
  if (data.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(data.email)) issues.push(labels.invalidEmail);

  if (!data.projects?.length) issues.push(`${labels.projects}: ${en ? "Add at least one project." : "أضف مشروعًا واحدًا على الأقل."}`);
  (data.projects || []).forEach((project, index) => {
    for (const [field, label] of [["title", labels.projectName], ["description", labels.projectDescription], ["role", labels.projectRole], ["year", labels.projectYear], ["url", labels.projectUrl]]) {
      if (!String(project[field] || "").trim()) issues.push(`${labels.projects} ${index + 1} — ${label}: ${en ? "required." : "مطلوب."}`);
    }
    if (project.url?.trim() && !webUrlIsValid(project.url)) issues.push(`${labels.projects} ${index + 1}: ${labels.links}`);
    const validProjectImage = webUrlIsValid(project.imageUrl) || dataAssetIsValid(project.imageUrl, /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/u, 750_000);
    if (project.imageUrl && !validProjectImage) issues.push(`${labels.projects} ${index + 1}: ${en ? "Choose a valid project image file." : "اختر ملف صورة صالحًا للمشروع."}`);
  });

  for (const [key, label] of [["experience", labels.experience], ["education", labels.education]]) {
    if (!data[key]?.length) issues.push(`${label}: ${en ? "Add at least one entry." : "أضف بندًا واحدًا على الأقل."}`);
    (data[key] || []).forEach((item, index) => {
      for (const [field, fieldLabel] of [["title", labels.entryTitle], ["organization", labels.organization], ["period", labels.period]]) {
        if (!String(item[field] || "").trim()) issues.push(`${label} ${index + 1} — ${fieldLabel}: ${en ? "required." : "مطلوب."}`);
      }
    });
  }
  const validPhoto = webUrlIsValid(data.profileImageUrl) || dataAssetIsValid(data.profileImageUrl, /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/u, 750_000);
  const validResume = webUrlIsValid(data.resumeUrl) || dataAssetIsValid(data.resumeUrl, /^data:application\/pdf;base64,[A-Za-z0-9+/]+={0,2}$/u, 1_200_000);
  if (data.profileImageUrl && !validPhoto) issues.push(`${labels.photo}: ${en ? "Choose a valid image file." : "اختر ملف صورة صالحًا."}`);
  if (data.resumeUrl && !validResume) issues.push(`${labels.resume}: ${en ? "Choose a valid PDF file." : "اختر ملف PDF صالحًا."}`);
  for (const [index, item] of (data.socialLinks || []).entries()) {
    if (Boolean(item.label?.trim()) !== Boolean(item.url?.trim())) issues.push(`${en ? "Social link" : "الرابط الاجتماعي"} ${index + 1}: ${en ? "Enter both a label and a URL, or remove the blank entry." : "أكمل اسم المنصة والرابط أو احذف البند الفارغ."}`);
    if (item.url?.trim() && !webUrlIsValid(item.url)) issues.push(`${labels.socialLinks || (en ? "Social link" : "الرابط الاجتماعي")} ${index + 1}: ${labels.links}`);
  }
  return issues;
}

