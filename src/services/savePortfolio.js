const saveUrl = import.meta.env?.VITE_PORTFOLIO_SAVE_URL?.trim();

export async function postPortfolioToEndpoint(endpoint, payload, fetcher = fetch) {
  const response = await fetcher(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error(`Portfolio save failed (${response.status}).`);
  return { savedToBackend: true };
}

export async function savePortfolioToBackend(payload) {
  if (!saveUrl) return { savedToBackend: false };
  return postPortfolioToEndpoint(saveUrl, payload);
}
