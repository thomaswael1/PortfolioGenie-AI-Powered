// src/components/ExportPanel.jsx
// Part 6 — UI for the Code Generator / Exporter.
// Place it anywhere in the editor (for example under the template picker).

import { useState } from "react";
import { copyPortfolioCode, downloadPortfolioZip } from "../services/exportPortfolio.js";

const text = {
  en: {
    title: "Export your portfolio",
    format: "Format",
    react: "React (Vite project)",
    html: "Static HTML + CSS",
    download: "Download ZIP",
    copy: "Copy code",
    working: "Preparing files...",
    done: "ZIP downloaded",
    copied: "Code copied to clipboard",
    failed: "Export failed. Please try again.",
    hint: "The export uses your selected template and language.",
  },
  ar: {
    title: "تصدير البورتفوليو",
    format: "الصيغة",
    react: "React (مشروع Vite)",
    html: "HTML + CSS ثابت",
    download: "تحميل ZIP",
    copy: "نسخ الكود",
    working: "جارٍ تجهيز الملفات...",
    done: "تم تحميل الملف",
    copied: "تم نسخ الكود",
    failed: "تعذر التصدير. حاول مرة أخرى.",
    hint: "التصدير يستخدم القالب واللغة المختارين حاليًا.",
  },
};

export default function ExportPanel({ data, templateId, language = "en", validate }) {
  const t = text[language] || text.en;
  const [format, setFormat] = useState("react");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ message: "", error: false });

  const run = async (action, successMessage) => {
    if (busy) return;
    // Optional: pass the app's validatePortfolio so users cannot export an incomplete portfolio.
    if (typeof validate === "function" && !validate()) {
  setStatus({ message: language === "ar" ? "أكمل البيانات المطلوبة في الفورم الأول (فوق) وبعدين صدّر." : "Complete the required fields in the form above, then export.", error: true });
  return;
}
    setBusy(true);
    setStatus({ message: t.working, error: false });
    try {
      await action({ data, templateId, language, format });
      setStatus({ message: successMessage, error: false });
    } catch (error) {
      console.error("Export failed:", error);
      setStatus({ message: t.failed, error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="editor-section export-section">
      <div className="editor-section-title"><span>06</span><h2>{t.title}</h2></div>
      <div className="template-options" role="radiogroup" aria-label={t.format}>
        {[["react", t.react], ["html", t.html]].map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={format === id}
            className={`template-option ${format === id ? "is-selected" : ""}`} onClick={() => setFormat(id)}>
            <span className="template-option-copy"><strong>{label}</strong></span>
            <span className="radio-dot" />
          </button>
        ))}
      </div>
      <div className="editor-actions">
        <button type="button" className="button button-dark" disabled={busy} onClick={() => run(downloadPortfolioZip, t.done)}>{t.download}</button>
        <button type="button" className="button button-save" disabled={busy} onClick={() => run(copyPortfolioCode, t.copied)}>{t.copy}</button>
        {status.message && <small className={`save-status${status.error ? " is-error" : ""}`} role="status">{status.message}</small>}
      </div>
      <small className="optional-label">{t.hint}</small>
    </section>
  );
}
