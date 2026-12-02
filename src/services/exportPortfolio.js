import { defaultPortfolio, normalizePortfolio } from "../data/defaultPortfolio.js";
import { getPortfolioAssetDataLength, MAX_LOCAL_ASSET_DATA_LENGTH } from "./validatePortfolio.js";

export const EXPORT_SCHEMA_VERSION = 2;
export const MAX_BACKUP_FILE_BYTES = 2_500_000;

const VALID_TEMPLATE_IDS = ["editorial", "studio", "grid"];

export function normalizeExportTemplateId(templateId) {
  return VALID_TEMPLATE_IDS.includes(templateId) ? templateId : "editorial";
}

export function normalizeExportLanguage(language) {
  return language === "en" ? "en" : "ar";
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildPortfolioFilename(name, templateId = "editorial", extension = "html") {
  const safeTemplate = normalizeExportTemplateId(templateId);
  const safeExt = String(extension || "html").replace(/[^a-z0-9]/giu, "").toLowerCase() || "html";
  const slug = String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/[<>:"/\\|?*\u0000-\u001F]+/gu, " ")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 48);

  const base = slug || "portfolio";
  return `${base}-${safeTemplate}.${safeExt}`;
}

export function serializePortfolioBackup({ data = {}, templateId = "editorial", language = "ar" } = {}) {
  const safeLanguage = normalizeExportLanguage(language);
  const safeTemplateId = normalizeExportTemplateId(templateId);
  const merged = { ...defaultPortfolio, ...data };

  const payload = {
    app: "PortfolioGenie",
    version: EXPORT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    templateId: safeTemplateId,
    language: safeLanguage,
    data: merged,
  };

  return JSON.stringify(payload, null, 2);
}

export function parsePortfolioBackup(jsonText) {
  if (typeof jsonText !== "string" || !jsonText.trim()) {
    throw new Error("invalid-json");
  }

  if (jsonText.length > MAX_BACKUP_FILE_BYTES) {
    throw new Error("backup-too-large");
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("invalid-json");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("invalid-backup-structure");
  }

  const hasEnvelope = parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data);
  const rawData = hasEnvelope ? parsed.data : parsed;

  const knownKeys = ["name", "title", "bio", "email", "phone", "projects", "skills", "experience", "education"];
  if (!hasEnvelope && !knownKeys.some((key) => key in rawData)) {
    throw new Error("invalid-backup-structure");
  }

  if (getPortfolioAssetDataLength(rawData) > MAX_LOCAL_ASSET_DATA_LENGTH) {
    throw new Error("backup-assets-too-large");
  }

  const language = normalizeExportLanguage(hasEnvelope ? parsed.language : rawData.language);
  const templateId = normalizeExportTemplateId(hasEnvelope ? parsed.templateId : rawData.templateId);
  const normalizedData = normalizePortfolio(rawData, language);

  if (getPortfolioAssetDataLength(normalizedData) > MAX_LOCAL_ASSET_DATA_LENGTH) {
    throw new Error("backup-assets-too-large");
  }

  return {
    data: normalizedData,
    templateId,
    language,
  };
}

const STANDALONE_ENHANCEMENT_SCRIPT = `
(function () {
  var resumeLinks = document.querySelectorAll('.resume-link[href^="data:application/pdf;base64,"]');
  resumeLinks.forEach(function (link) {
    try {
      var href = link.getAttribute('href') || '';
      var base64 = href.slice(href.indexOf(',') + 1);
      var binary = atob(base64);
      var bytes = new Uint8Array(binary.length);
      for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      var blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      link.setAttribute('href', blobUrl);
    } catch (e) {
      link.setAttribute('download', 'resume.pdf');
    }
  });

  document.addEventListener('click', function (event) {
    var anchor = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    var targetId = anchor.getAttribute('href').slice(1);
    if (!targetId) return;
    var target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
`.trim();

export function buildStandalonePortfolioHtml({
  bodyMarkup,
  cssText = "",
  data = {},
  templateId = "editorial",
  language = "ar",
} = {}) {
  if (typeof bodyMarkup !== "string" || !bodyMarkup.trim()) {
    throw new Error("missing-body-markup");
  }

  const safeLanguage = normalizeExportLanguage(language);
  const safeTemplateId = normalizeExportTemplateId(templateId);
  const dir = safeLanguage === "en" ? "ltr" : "rtl";
  const normalized = normalizePortfolio(data, safeLanguage);

  const rawTitle = normalized.name.trim()
    ? `${normalized.name.trim()} — ${normalized.title.trim() || (safeLanguage === "en" ? "Portfolio" : "معرض أعمال")}`
    : "PortfolioGenie";
  const rawDescription = (
    normalized.bio.trim()
    || (safeLanguage === "en"
      ? "Personal portfolio built with PortfolioGenie."
      : "معرض أعمال شخصي تم إنشاؤه عبر PortfolioGenie.")
  ).slice(0, 160);

  const safeTitle = escapeHtml(rawTitle);
  const safeDescription = escapeHtml(rawDescription);
  const safeCss = String(cssText || "").replace(/<\/style/giu, "<\\/style");

  return `<!doctype html>
<html lang="${safeLanguage}" dir="${dir}" data-template="${safeTemplateId}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="generator" content="PortfolioGenie" />
    <meta name="description" content="${safeDescription}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDescription}" />
    <title>${safeTitle}</title>
    <style>
${safeCss}
.exported-portfolio-shell{min-height:100vh;margin:0;padding:0}
@media print{
  body{background:#fff!important}
  .portfolio{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .editorial-card,.studio-card,.grid-project-card,.credential-item{break-inside:avoid;page-break-inside:avoid}
}
    </style>
  </head>
  <body>
    <div class="full-preview full-preview-shared exported-portfolio-shell" dir="${dir}" lang="${safeLanguage}">
      <div class="full-preview-canvas">
        ${bodyMarkup}
      </div>
    </div>
    <script>${STANDALONE_ENHANCEMENT_SCRIPT}</script>
  </body>
</html>
`;
}

export function downloadTextFile(content, filename, mimeType = "text/html;charset=utf-8") {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
