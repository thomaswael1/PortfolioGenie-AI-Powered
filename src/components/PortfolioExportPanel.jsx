import { useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PortfolioPreview from "./PortfolioPreview.jsx";
import portfolioStyles from "../styles.css?inline";
import { validatePortfolio } from "../services/validatePortfolio.js";
import {
  buildPortfolioFilename,
  buildStandalonePortfolioHtml,
  downloadTextFile,
  MAX_BACKUP_FILE_BYTES,
  parsePortfolioBackup,
  serializePortfolioBackup,
} from "../services/exportPortfolio.js";

export function exportPortfolioAsHtml({ data, templateId, language }) {
  const bodyMarkup = renderToStaticMarkup(
    <PortfolioPreview data={data} templateId={templateId} language={language} />,
  );
  const html = buildStandalonePortfolioHtml({
    bodyMarkup,
    cssText: portfolioStyles,
    data,
    templateId,
    language,
  });
  const filename = buildPortfolioFilename(data?.name, templateId, "html");
  downloadTextFile(html, filename, "text/html;charset=utf-8");
  return filename;
}

export function exportPortfolioAsJson({ data, templateId, language }) {
  const jsonContent = serializePortfolioBackup({ data, templateId, language });
  const filename = buildPortfolioFilename(data?.name, templateId, "json");
  downloadTextFile(jsonContent, filename, "application/json;charset=utf-8");
  return filename;
}

export function printPortfolioAsPdf() {
  window.print();
}

const copy = {
  ar: {
    sectionNumber: "06",
    title: "التصدير والنسخ الاحتياطي",
    subtitle: "صدّر موقعك كملف HTML مستقل جاهز للنشر، أو احفظه كـ PDF، أو احتفظ بنسخة بيانات JSON للعودة إليها لاحقًا.",
    downloadHtml: "تحميل صفحة HTML جاهزة",
    downloadHtmlHint: "ملف واحد يعمل بدون خادم",
    printPdf: "حفظ كـ PDF / طباعة",
    printPdfHint: "تنسيق جاهز للطباعة",
    exportJson: "تصدير مسودة JSON",
    importJson: "استيراد ملف JSON",
    htmlExported: "تم تجهيز وتحميل ملف HTML المستقل بنجاح.",
    htmlFailed: "تعذر تصدير ملف HTML. حاول مرة أخرى.",
    jsonExported: "تم تحميل ملف النسخة الاحتياطية (JSON).",
    jsonImported: "تم استيراد بيانات البورتفوليو وتحديث المحرر بنجاح.",
    invalidJson: "الملف المختار ليس ملف JSON صالحًا للبورتفوليو.",
    backupTooLarge: "حجم ملف النسخة الاحتياطية أكبر من الحد المسموح به.",
    assetsTooLarge: "الملفات المرفقة داخل النسخة أكبر من سعة المتصفح الآمنة.",
  },
  en: {
    sectionNumber: "06",
    title: "Export & Backup",
    subtitle: "Download a ready-to-host standalone HTML page, print or save as PDF, or keep a portable JSON draft backup.",
    downloadHtml: "Download HTML page",
    downloadHtmlHint: "Single self-contained file",
    printPdf: "Save as PDF / Print",
    printPdfHint: "Print-optimized layout",
    exportJson: "Export JSON backup",
    importJson: "Import JSON file",
    htmlExported: "Standalone HTML portfolio downloaded.",
    htmlFailed: "Could not export HTML file. Please try again.",
    jsonExported: "JSON backup downloaded.",
    jsonImported: "Portfolio backup imported into the editor.",
    invalidJson: "Choose a valid PortfolioGenie JSON backup file.",
    backupTooLarge: "This backup file exceeds the maximum allowed size.",
    assetsTooLarge: "Embedded uploads in this backup exceed safe browser storage.",
  },
};

export default function PortfolioExportPanel({
  data,
  templateId,
  language = "ar",
  phoneCountry = "EG",
  disabled = false,
  onValidationIssues,
  onImportBackup,
}) {
  const t = copy[language === "en" ? "en" : "ar"];
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState({ message: "", isError: false });

  const ensureValidBeforePublish = () => {
    const issues = validatePortfolio(data, language, phoneCountry);
    if (issues.length > 0) {
      setStatus({ message: "", isError: false });
      onValidationIssues?.(issues);
      return false;
    }
    onValidationIssues?.([]);
    return true;
  };

  const handleExportHtml = () => {
    if (disabled || !ensureValidBeforePublish()) return;
    try {
      exportPortfolioAsHtml({ data, templateId, language });
      setStatus({ message: t.htmlExported, isError: false });
    } catch (error) {
      console.error("HTML portfolio export failed:", error);
      setStatus({ message: t.htmlFailed, isError: true });
    }
  };

  const handlePrintPdf = () => {
    if (disabled || !ensureValidBeforePublish()) return;
    setStatus({ message: "", isError: false });
    printPortfolioAsPdf();
  };

  const handleExportJson = () => {
    if (disabled) return;
    try {
      exportPortfolioAsJson({ data, templateId, language });
      setStatus({ message: t.jsonExported, isError: false });
    } catch (error) {
      console.error("JSON backup export failed:", error);
      setStatus({ message: t.htmlFailed, isError: true });
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || disabled) return;

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setStatus({ message: t.backupTooLarge, isError: true });
      return;
    }

    try {
      const text = await file.text();
      const imported = parsePortfolioBackup(text);
      onImportBackup?.(imported);
      setStatus({ message: t.jsonImported, isError: false });
    } catch (error) {
      const errorMap = {
        "backup-too-large": t.backupTooLarge,
        "backup-assets-too-large": t.assetsTooLarge,
        "invalid-json": t.invalidJson,
        "invalid-backup-structure": t.invalidJson,
      };
      setStatus({
        message: errorMap[error?.message] || t.invalidJson,
        isError: true,
      });
    }
  };

  return (
    <section className="editor-section export-section" aria-labelledby="export-section-heading">
      <div className="editor-section-title">
        <span>{t.sectionNumber}</span>
        <h2 id="export-section-heading">{t.title}</h2>
      </div>
      <p className="export-description">{t.subtitle}</p>

      <div className="export-primary-grid">
        <button
          type="button"
          className="export-card-button export-card-html"
          onClick={handleExportHtml}
          disabled={disabled}
        >
          <strong>{t.downloadHtml} ↓</strong>
          <small>{t.downloadHtmlHint}</small>
        </button>

        <button
          type="button"
          className="export-card-button export-card-pdf"
          onClick={handlePrintPdf}
          disabled={disabled}
        >
          <strong>{t.printPdf} ⎙</strong>
          <small>{t.printPdfHint}</small>
        </button>
      </div>

      <div className="export-json-row">
        <button
          type="button"
          className="export-secondary-button"
          onClick={handleExportJson}
          disabled={disabled}
        >
          {t.exportJson}
        </button>

        <button
          type="button"
          className="export-secondary-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
        >
          {t.importJson}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={handleFileChange}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      {status.message && (
        <small
          className={`export-status${status.isError ? " is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {status.message}
        </small>
      )}
    </section>
  );
}
