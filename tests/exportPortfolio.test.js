import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPortfolioFilename,
  buildStandalonePortfolioHtml,
  MAX_BACKUP_FILE_BYTES,
  parsePortfolioBackup,
  serializePortfolioBackup,
} from "../src/services/exportPortfolio.js";
import { MAX_LOCAL_ASSET_DATA_LENGTH } from "../src/services/validatePortfolio.js";

const samplePortfolio = () => ({
  name: "Jana Ayman",
  title: "Frontend Developer",
  bio: "Building accessible React interfaces and modern web portfolios.",
  email: "jana@example.com",
  phone: "+201001234567",
  location: "Cairo, Egypt",
  availability: "Available for internships",
  profileImageUrl: "data:image/webp;base64,aGVsbG8=",
  resumeUrl: "data:application/pdf;base64,JVBERi0xLjQ=",
  skills: ["REACT", "JAVASCRIPT"],
  experience: [{ title: "Frontend Intern", organization: "Tech Lab", period: "2025–2026", description: "Built UI modules." }],
  education: [{ title: "BSc Computer Science", organization: "University", period: "2022–2026", description: "" }],
  projects: [{
    title: "PortfolioGenie",
    description: "AI-powered portfolio builder and exporter.",
    role: "Frontend Engineer",
    year: "2026",
    url: "https://example.com/portfoliogenie",
    imageUrl: "",
    color: "mint",
  }],
  socialLinks: [{ label: "GitHub", url: "https://github.com/janaayman-lgtm" }],
});

test("buildPortfolioFilename creates clean slugs for English, Arabic, and empty names", () => {
  assert.equal(buildPortfolioFilename("Jana Ayman!", "studio", "html"), "jana-ayman-studio.html");
  assert.equal(buildPortfolioFilename("جنى أيمن", "editorial", "json"), "جنى-أيمن-editorial.json");
  assert.equal(buildPortfolioFilename("   ", "unknown-template", "html"), "portfolio-editorial.html");
});

test("serializePortfolioBackup and parsePortfolioBackup round-trip portfolio data, template, and language", () => {
  const original = samplePortfolio();
  const backupJson = serializePortfolioBackup({
    data: original,
    templateId: "grid",
    language: "en",
  });

  const restored = parsePortfolioBackup(backupJson);
  assert.equal(restored.templateId, "grid");
  assert.equal(restored.language, "en");
  assert.equal(restored.data.name, "Jana Ayman");
  assert.deepEqual(restored.data.skills, ["REACT", "JAVASCRIPT"]);
  assert.equal(restored.data.projects[0].title, "PortfolioGenie");
  assert.equal(restored.data.resumeUrl, "data:application/pdf;base64,JVBERi0xLjQ=");
});

test("parsePortfolioBackup accepts raw portfolio objects and strips unsafe URLs", () => {
  const raw = {
    ...samplePortfolio(),
    profileImageUrl: "javascript:alert(1)",
    projects: [{
      title: "Demo",
      description: "Test",
      role: "Dev",
      year: "2026",
      url: "javascript:evil()",
      imageUrl: "",
      color: "peach",
    }],
  };

  const restored = parsePortfolioBackup(JSON.stringify(raw));
  assert.equal(restored.templateId, "editorial");
  assert.equal(restored.language, "ar");
  assert.equal(restored.data.profileImageUrl, "");
  assert.equal(restored.data.projects[0].url, "");
});

test("parsePortfolioBackup rejects malformed JSON, invalid structures, and oversized payloads", () => {
  assert.throws(() => parsePortfolioBackup(""), /invalid-json/);
  assert.throws(() => parsePortfolioBackup("{not-json"), /invalid-json/);
  assert.throws(() => parsePortfolioBackup(JSON.stringify(["array"])), /invalid-backup-structure/);
  assert.throws(() => parsePortfolioBackup(JSON.stringify({ randomKey: 123 })), /invalid-backup-structure/);
  assert.throws(() => parsePortfolioBackup("x".repeat(MAX_BACKUP_FILE_BYTES + 10)), /backup-too-large/);

  const hugeAssetPortfolio = samplePortfolio();
  hugeAssetPortfolio.profileImageUrl = `data:image/webp;base64,${"A".repeat(MAX_LOCAL_ASSET_DATA_LENGTH)}`;
  const hugeJson = serializePortfolioBackup({ data: hugeAssetPortfolio, templateId: "editorial", language: "en" });
  assert.throws(() => parsePortfolioBackup(hugeJson), /backup-assets-too-large/);
});

test("buildStandalonePortfolioHtml generates complete HTML5 document and escapes metadata safely", () => {
  const data = {
    ...samplePortfolio(),
    name: 'Jana <script>alert("xss")</script>',
    bio: 'Developer & "UI" creator',
  };

  const html = buildStandalonePortfolioHtml({
    bodyMarkup: '<div class="portfolio portfolio-studio"><h1>Jana</h1></div>',
    cssText: ".portfolio{color:#222}</style><script>bad()</script>",
    data,
    templateId: "studio",
    language: "en",
  });

  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(html.includes('lang="en" dir="ltr" data-template="studio"'));
  assert.ok(!html.includes('<script>alert("xss")</script>'));
  assert.ok(html.includes("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"));
  assert.ok(!html.includes("</style><script>bad()"));
  assert.ok(html.includes('<div class="portfolio portfolio-studio"><h1>Jana</h1></div>'));
});
