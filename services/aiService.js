const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

async function callGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing in environment variables");
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Groq API request failed");
  }

  return data.choices[0].message.content.trim();
}

export async function enhanceProjectDescription({ title, description, stack = [] }) {
  const prompt = `Rewrite this software project description to be more professional and optimized for tech recruiters and SEO.
Use strong action verbs, mention the tech stack naturally, and keep it to 3 short sentences max. Return only the final text.

Project: ${title}
Tech Stack: ${stack.join(", ")}
Original Description: ${description}`;

  return await callGroq(prompt);
}

export async function generateAboutMe({ name, role, languages = [] }) {
  const prompt = `Write a short, engaging "About Me" section in the first person ("I am...") for a junior developer's portfolio.
Highlight their coding focus based on their top GitHub languages. Keep it around 50-60 words and return only the bio text.

Name: ${name}
Role: ${role}
Top Languages: ${languages.join(", ")}`;

  return await callGroq(prompt);
}
