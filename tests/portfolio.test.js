import test from "node:test";
import assert from "node:assert/strict";
import { normalizePortfolio } from "../src/data/defaultPortfolio.js";
import { createPortfolioShareUrl, readSharedPortfolio } from "../src/services/sharePortfolio.js";
import { MAX_LOCAL_ASSET_DATA_LENGTH, validatePortfolio } from "../src/services/validatePortfolio.js";
import { postPortfolioToEndpoint } from "../src/services/savePortfolio.js";

const validPortfolio = () => ({
  name: "Yousef Ayman",
  title: "Frontend Developer",
  bio: "Frontend developer focused on React.",
  email: "name@example.com",
  phone: "+201001234567",
  availability: "Available for freelance work",
  profileImageUrl: "",
  resumeUrl: "data:application/pdf;base64,JVBERi0xLjQ=",
  skills: ["REACT"],
  experience: [{ title: "Developer", organization: "Studio", period: "2024–2026", description: "" }],
  education: [{ title: "BSc", organization: "Academy", period: "2020–2024", description: "" }],
  projects: [{ title: "Portfolio", description: "Portfolio site", role: "Frontend", year: "2026", url: "https://example.com/project", imageUrl: "", color: "peach" }],
  socialLinks: [],
});

test("complete portfolio validates; profile photo and social links remain optional", () => {
  assert.deepEqual(validatePortfolio(validPortfolio(), "en", "EG"), []);
});

test("each required top-level field blocks saving when empty", () => {
  for (const field of ["name", "title", "bio", "email", "phone", "availability", "resumeUrl"]) {
    const data = validPortfolio();
    data[field] = "";
    assert.ok(validatePortfolio(data, "en", "EG").length > 0, `${field} should be required`);
  }
});

test("project title, description, role, year and URL are required", () => {
  for (const field of ["title", "description", "role", "year", "url"]) {
    const data = validPortfolio();
    data.projects[0][field] = "";
    assert.ok(validatePortfolio(data, "en", "EG").some((issue) => issue.includes("Projects 1")), `${field} should be required`);
  }
});

test("at least one complete education and work entry are required", () => {
  for (const section of ["experience", "education"]) {
    const data = validPortfolio();
    data[section] = [];
    assert.ok(validatePortfolio(data, "en", "EG").length > 0, `${section} should be required`);
  }
  const data = validPortfolio();
  data.education[0].organization = "";
  assert.ok(validatePortfolio(data, "ar", "EG").some((issue) => issue.includes("التعليم")));
});

test("invalid email, country-mismatched phone, and unsafe project URL are rejected", () => {
  const data = validPortfolio();
  data.email = "not-an-email";
  data.projects[0].url = "javascript:alert(1)";
  const issues = validatePortfolio(data, "en", "US");
  assert.ok(issues.some((issue) => issue.includes("valid email")));
  assert.ok(issues.some((issue) => issue.includes("international number")));
  assert.ok(issues.some((issue) => issue.includes("http:// or https://")));
});

test("social links are optional, but an entered link must include a valid label and URL", () => {
  const data = validPortfolio();
  data.socialLinks = [{ label: "LinkedIn", url: "" }];
  assert.ok(validatePortfolio(data, "en", "EG").some((issue) => issue.includes("Social link 1")));
  data.socialLinks = [{ label: "LinkedIn", url: "https://example.com/in/name" }];
  assert.deepEqual(validatePortfolio(data, "en", "EG"), []);
});

test("profile and project images are optional but only safe URLs or supported image data are accepted", () => {
  const data = validPortfolio();
  assert.deepEqual(validatePortfolio(data, "en", "EG"), []);
  data.profileImageUrl = "javascript:alert(1)";
  assert.ok(validatePortfolio(data, "en", "EG").some((issue) => issue.includes("Profile photo")));
  data.profileImageUrl = "";
  data.projects[0].imageUrl = "data:text/html;base64,PHNjcmlwdD4=";
  assert.ok(validatePortfolio(data, "en", "EG").some((issue) => issue.includes("project image")));
});

test("combined uploaded file data cannot exceed the safe local browser storage budget", () => {
  const data = validPortfolio();
  data.profileImageUrl = `data:image/webp;base64,${"A".repeat(MAX_LOCAL_ASSET_DATA_LENGTH)}`;
  assert.ok(validatePortfolio(data, "en", "EG").some((issue) => issue.includes("too large to save safely")));
});

test("normalization removes unsafe links and keeps upload data URLs", () => {
  const normalized = normalizePortfolio({
    profileImageUrl: "data:image/webp;base64,aGVsbG8=",
    resumeUrl: "data:application/pdf;base64,JVBERi0xLjQ=",
    projects: [{ title: "A", description: "B", role: "C", year: "2026", url: "javascript:alert(1)", imageUrl: "data:image/webp;base64,aGVsbG8=" }],
  });
  assert.equal(normalized.profileImageUrl, "data:image/webp;base64,aGVsbG8=");
  assert.equal(normalized.resumeUrl, "data:application/pdf;base64,JVBERi0xLjQ=");
  assert.equal(normalized.projects[0].url, "");
  assert.equal(normalized.projects[0].imageUrl, "data:image/webp;base64,aGVsbG8=");
});

test("share links round-trip the portfolio and reject oversized payloads", () => {
  const originalWindow = globalThis.window;
  globalThis.window = { location: { href: "http://localhost:5173/preview/editorial" } };
  try {
    const data = validPortfolio();
    const url = createPortfolioShareUrl(data, "grid", "en");
    assert.ok(url);
    const parsed = readSharedPortfolio(new URL(url).hash);
    assert.equal(parsed.templateId, "grid");
    assert.equal(parsed.language, "en");
    assert.deepEqual(parsed.data, data);
    assert.equal(createPortfolioShareUrl({ data: "x".repeat(10_000) }, "grid", "en"), null);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test("backend save sends the agreed POST JSON payload and reports non-2xx responses", async () => {
  const payload = { data: validPortfolio(), templateId: "editorial", language: "en" };
  let request;
  const success = await postPortfolioToEndpoint("http://localhost:3000/api/portfolios", payload, async (...args) => {
    request = args;
    return { ok: true, status: 201 };
  });
  assert.deepEqual(success, { savedToBackend: true });
  assert.equal(request[0], "http://localhost:3000/api/portfolios");
  assert.equal(request[1].method, "POST");
  assert.equal(request[1].headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(request[1].body), payload);
  await assert.rejects(
    postPortfolioToEndpoint("/api/portfolios", payload, async () => ({ ok: false, status: 500 })),
    /500/,
  );
});
