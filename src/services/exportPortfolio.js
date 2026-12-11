// src/services/exportPortfolio.js
// Part 6 — Exporter: builds a ZIP with JSZip, downloads it, or copies code.
//
// Requires:  npm install jszip
//
// Usage:
//   await downloadPortfolioZip({ data, templateId, language, format: "react" });
//   await copyPortfolioCode({ data, templateId, language, format: "html" });

import JSZip from "jszip";
import { generatePortfolioProject, generateStaticHtml } from "./codeGenerator.js";

// Pull the compiled editor stylesheet text so the exported site looks identical.
// Vite exposes the raw CSS when you import it with the ?raw suffix.
import cssText from "../styles.css?raw";

function slugify(value) {
  return String(value || "portfolio")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "portfolio";
}

export function buildFiles({ data, templateId, language, format = "react" }) {
  const options = { data, templateId, language, cssText };
  return format === "html" ? generateStaticHtml(options) : generatePortfolioProject(options);
}

export async function buildPortfolioZip({ data, templateId, language, format = "react" }) {
  const files = buildFiles({ data, templateId, language, format });
  const zip = new JSZip();
  const root = zip.folder(`${slugify(data?.name)}-portfolio`);
  files.forEach((file) => root.file(file.path, file.content));
  return zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

export async function downloadPortfolioZip({ data, templateId, language, format = "react" }) {
  const blob = await buildPortfolioZip({ data, templateId, language, format });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slugify(data?.name)}-portfolio-${format}.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// Joins every generated file into one text block (with a header per file) for "Copy code".
export function filesToText(files) {
  return files
    .map((file) => `/* ===== ${file.path} ===== */\n${file.content}`)
    .join("\n\n");
}

export async function copyPortfolioCode({ data, templateId, language, format = "react" }) {
  const text = filesToText(buildFiles({ data, templateId, language, format }));
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return text.length;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
  return text.length;
}
