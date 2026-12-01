export async function optimizeProjectAPI(title: string, description: string, stack: string[]) {
  const res = await fetch("/api/ai/enhance-project", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description, stack }),
  });
  if (!res.ok) throw new Error("Failed to optimize description");
  const data = await res.json();
  return data.optimizedDescription;
}

export async function generateBioAPI(name: string, role: string, languages: string[]) {
  const res = await fetch("/api/ai/generate-bio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, role, languages }),
  });
  if (!res.ok) throw new Error("Failed to generate bio");
  const data = await res.json();
  return data.bio;
}
