const API_URL = "https://api.mymemory.translated.net/get";
const MAX_REQUEST_BYTES = 450;

function splitIntoSafeChunks(value) {
  const tokens = value.match(/\S+\s*/gu) || [];
  const chunks = [];
  let chunk = "";
  for (const token of tokens) {
    if (chunk && new TextEncoder().encode(chunk + token).length > MAX_REQUEST_BYTES) {
      chunks.push(chunk);
      chunk = "";
    }
    if (new TextEncoder().encode(token).length > MAX_REQUEST_BYTES) {
      throw new Error("A single word is too long to translate.");
    }
    chunk += token;
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

async function translateText(value, source, target, signal) {
  if (!value.trim()) return value;
  const chunks = splitIntoSafeChunks(value);
  const translated = [];
  for (const chunk of chunks) {
    const params = new URLSearchParams({ q: chunk, langpair: `${source}|${target}`, mt: "1" });
    const response = await fetch(`${API_URL}?${params}`, { signal });
    if (!response.ok) throw new Error(`Translation service returned ${response.status}.`);
    const result = await response.json();
    if (Number(result.responseStatus) !== 200 || typeof result.responseData?.translatedText !== "string") {
      throw new Error(result.responseDetails || "Translation service could not translate this text.");
    }
    translated.push(result.responseData.translatedText);
  }
  return translated.join("");
}

export async function translatePortfolio(data, source, target) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  const translate = (value) => translateText(value, source, target, controller.signal);
  try {
    const [name, title, bio, location, availability, skills, projects] = await Promise.all([
      translate(data.name || ""),
      translate(data.title || ""),
      translate(data.bio || ""),
      translate(data.location || ""),
      translate(data.availability || ""),
      Promise.all((data.skills || []).map((skill) => /[\u0600-\u06FF]/u.test(skill) ? translateText(skill, "ar", "en", controller.signal) : skill)),
      Promise.all((data.projects || []).map(async (project) => ({
        ...project,
        title: await translate(project.title || ""),
        description: await translate(project.description || ""),
        role: await translate(project.role || ""),
      }))),
    ]);

    return { ...data, name, title, bio, location, availability, skills, projects };
  } catch (error) {
    controller.abort();
    if (error.name === "AbortError") throw new Error("Translation request timed out.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function portfolioCacheKey(data, source, target) {
  // Reuse the previous translation when switching back and forth without edits.
  return `v6:${source}:${target}:${JSON.stringify(data)}`;
}

function titleCaseName(name) {
  return name.trim().split(/\s+/u).map((part) => {
    const letters = Array.from(part.toLocaleLowerCase("en"));
    const firstLetter = letters.findIndex((character) => /\p{L}/u.test(character));
    if (firstLetter >= 0) letters[firstLetter] = letters[firstLetter].toLocaleUpperCase("en");
    return letters.join("");
  }).join(" ");
}

export function formatPortfolioForLanguage(data, language) {
  return {
    ...data,
    name: language === "en" ? titleCaseName(data.name || "") : data.name,
    skills: (data.skills || []).map((skill) => skill.toLocaleUpperCase("en")),
  };
}
