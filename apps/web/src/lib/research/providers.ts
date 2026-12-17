export type SearchResult = { title: string; url: string; snippet: string; source: string };

export type SearchProvider = {
  id: string;
  name: string;
  envVar: string;
  configured: boolean;
  search: (query: string) => Promise<SearchResult[]>;
};

function env(name: string) {
  const v = process.env[name]?.trim();
  return v ? v : undefined;
}

async function tavilySearch(query: string): Promise<SearchResult[]> {
  const key = env('TAVILY_API_KEY');
  if (!key) return [];
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: key, query, max_results: 5, include_answer: false }),
  });
  if (!res.ok) throw new Error(`Tavily ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { results?: Array<{ title?: string; url?: string; content?: string }> };
  return (data.results ?? []).map((r) => ({ title: r.title ?? r.url ?? 'Résultat', url: r.url ?? '', snippet: r.content ?? '', source: 'tavily' })).filter((r) => r.url);
}

async function braveSearch(query: string): Promise<SearchResult[]> {
  const key = env('BRAVE_SEARCH_API_KEY');
  if (!key) return [];
  const res = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`, {
    headers: { Accept: 'application/json', 'X-Subscription-Token': key },
  });
  if (!res.ok) throw new Error(`Brave ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { web?: { results?: Array<{ title?: string; url?: string; description?: string }> } };
  return (data.web?.results ?? []).map((r) => ({ title: r.title ?? r.url ?? 'Résultat', url: r.url ?? '', snippet: r.description ?? '', source: 'brave' })).filter((r) => r.url);
}

async function serperSearch(query: string): Promise<SearchResult[]> {
  const key = env('SERPER_API_KEY');
  if (!key) return [];
  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': key },
    body: JSON.stringify({ q: query, num: 5 }),
  });
  if (!res.ok) throw new Error(`Serper ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { organic?: Array<{ title?: string; link?: string; snippet?: string }> };
  return (data.organic ?? []).map((r) => ({ title: r.title ?? r.link ?? 'Résultat', url: r.link ?? '', snippet: r.snippet ?? '', source: 'serper' })).filter((r) => r.url);
}

export function getSearchProviders(): SearchProvider[] {
  return [
    { id: 'tavily', name: 'Tavily', envVar: 'TAVILY_API_KEY', configured: Boolean(env('TAVILY_API_KEY')), search: tavilySearch },
    { id: 'brave', name: 'Brave Search', envVar: 'BRAVE_SEARCH_API_KEY', configured: Boolean(env('BRAVE_SEARCH_API_KEY')), search: braveSearch },
    { id: 'serper', name: 'Serper', envVar: 'SERPER_API_KEY', configured: Boolean(env('SERPER_API_KEY')), search: serperSearch },
  ];
}

export async function runWebSearch(query: string): Promise<{ provider: string | null; results: SearchResult[]; error?: string }> {
  const providers = getSearchProviders().filter((p) => p.configured);
  const p = providers[0];
  if (!p) return { provider: null, results: [] };
  try {
    const results = await p.search(query);
    return { provider: p.id, results };
  } catch (e) {
    return { provider: p.id, results: [], error: e instanceof Error ? e.message : 'Erreur recherche.' };
  }
}
