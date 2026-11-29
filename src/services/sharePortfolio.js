const SHARE_PREFIX = "#portfolio=";

function toBase64Url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}

function fromBase64Url(value) {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function readSharedPortfolio(hash = window.location.hash) {
  if (!hash.startsWith(SHARE_PREFIX)) return null;
  try {
    const shared = JSON.parse(fromBase64Url(hash.slice(SHARE_PREFIX.length)));
    if (!shared || typeof shared !== "object" || !shared.data || typeof shared.data !== "object") return null;
    return { data: shared.data, language: shared.language === "en" ? "en" : "ar", templateId: typeof shared.templateId === "string" ? shared.templateId : "editorial" };
  } catch {
    return null;
  }
}

export function createPortfolioShareUrl(data, templateId, language) {
  const encoded = toBase64Url(JSON.stringify({ data, templateId, language }));
  if (encoded.length > 6000) return null;
  const url = new URL(window.location.href);
  url.hash = `${SHARE_PREFIX}${encoded}`;
  return url.href;
}
