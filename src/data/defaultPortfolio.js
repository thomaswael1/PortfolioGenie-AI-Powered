export const defaultPortfolio = {
  name: "",
  title: "",
  bio: "",
  email: "",
  phone: "",
  location: "",
  availability: "",
  profileImageUrl: "",
  resumeUrl: "",
  skills: [],
  experience: [],
  education: [],
  projects: [{ title: "", description: "", role: "", year: "", url: "", imageUrl: "", color: "peach" }],
  socialLinks: [],
};

export const defaultPortfolioEnglish = defaultPortfolio;

function safeWebUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch {
    return "";
  }
}

function safeProfileAsset(value, pattern, maxLength) {
  if (typeof value !== "string" || !value.trim()) return "";
  if (value.length <= maxLength && pattern.test(value)) return value;
  return safeWebUrl(value);
}

export function normalizePortfolio(input = {}, language = "ar") {
  const value = { ...defaultPortfolio, ...input };
  return {
    ...value,
    name: typeof value.name === "string" ? value.name : "",
    title: typeof value.title === "string" ? value.title : "",
    bio: typeof value.bio === "string" ? value.bio : "",
    email: typeof value.email === "string" ? value.email : "",
    phone: typeof value.phone === "string" ? value.phone : "",
    location: typeof value.location === "string" ? value.location : "",
    availability: typeof value.availability === "string" ? value.availability : "",
    profileImageUrl: safeProfileAsset(value.profileImageUrl, /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/u, 750_000),
    resumeUrl: safeProfileAsset(value.resumeUrl, /^data:application\/pdf;base64,[A-Za-z0-9+/]+={0,2}$/u, 1_200_000),
    skills: Array.isArray(value.skills) ? value.skills.filter((item) => typeof item === "string").map((item) => item.toLocaleUpperCase("en")) : [],
    experience: normalizeHistory(value.experience),
    education: normalizeHistory(value.education),
    projects: Array.isArray(value.projects)
      ? value.projects.filter((item) => item && typeof item === "object" && [item.title, item.description, item.role, item.year].some((field) => String(field || "").trim())).map((item) => ({
          title: typeof item.title === "string" ? item.title : "",
          description: typeof item.description === "string" ? item.description : "",
          role: typeof item.role === "string" ? item.role : "",
          year: typeof item.year === "string" || typeof item.year === "number" ? String(item.year) : "",
          url: safeWebUrl(item.url),
          imageUrl: safeProfileAsset(item.imageUrl, /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/u, 750_000),
          color: typeof item.color === "string" ? item.color : "peach",
        }))
      : [],
    socialLinks: Array.isArray(value.socialLinks)
      ? value.socialLinks.filter((item) => item && typeof item === "object").map((item) => ({
          label: typeof item.label === "string" ? item.label : "",
          url: safeWebUrl(item.url),
        })).filter((item) => item.label && item.url)
      : [],
  };
}

function normalizeHistory(items) {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => item && typeof item === "object" && [item.title, item.organization, item.description, item.period].some((field) => String(field || "").trim())).map((item) => ({
    title: typeof item.title === "string" ? item.title : "",
    organization: typeof item.organization === "string" ? item.organization : "",
    description: typeof item.description === "string" ? item.description : "",
    period: typeof item.period === "string" || typeof item.period === "number" ? String(item.period) : "",
  }));
}
