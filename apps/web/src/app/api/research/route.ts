import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { createAdapter, moderateInput, routeModel } from '@aldetic/ai';
import { getSearchProviders, runWebSearch } from '@/lib/research/providers';

export const runtime = 'nodejs';

const schema = z.object({
  query: z.string().min(3).max(1000),
  model: z.string().optional(),
  mode: z.enum(['standard', 'libre']).default('standard'),
});

function sse(data: unknown) { return `data: ${JSON.stringify(data)}\n\n`; }

export async function GET() {
  const providers = getSearchProviders().map((p) => ({ id: p.id, name: p.name, envVar: p.envVar, configured: p.configured }));
  return new Response(JSON.stringify({ ok: true, providers }), { headers: { 'Content-Type': 'application/json' } });
}

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new Response(sse({ type: 'error', error: 'Requête invalide.' }), { status: 400, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
  }
  const { query, model, mode } = parsed.data;
  const mod = moderateInput(query, mode);
  if (!mod.allowed) {
    return new Response(sse({ type: 'error', error: mod.reason ?? 'Bloqué.' }), { status: 400, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
  }
  if (mode === 'libre') {
    return new Response(sse({ type: 'error', error: 'Mode Libre BLOQUÉ (non configuré).' }), { status: 403, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
  }

  const search = await runWebSearch(query);

  const decision = routeModel({ task: 'reasoning', quality: 'balanced', mode, requestedModel: model }, process.env);
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(sse({ type: 'meta', searchProvider: search.provider, resultsCount: search.results.length, searchError: search.error ?? null })));
      if (search.results.length > 0) {
        controller.enqueue(encoder.encode(sse({ type: 'sources', results: search.results })));
      } else {
        controller.enqueue(encoder.encode(sse({ type: 'notice', message: search.provider
          ? `Recherche web configurée (${search.provider}) mais aucun résultat exploitable: ${search.error ?? 'réponse vide'}.`
          : 'Aucun fournisseur de recherche web configuré (TAVILY_API_KEY / BRAVE_SEARCH_API_KEY / SERPER_API_KEY). Le rapport sera produit sans sources web vérifiées.' })));
      }

      if (!decision.provider || !decision.model) {
        controller.enqueue(encoder.encode(sse({ type: 'error', error: decision.reason, hint: 'Configurez une clé fournisseur IA pour générer la synthèse.' })));
        controller.close();
        return;
      }
      const adapter = createAdapter(decision.provider);
      if (!adapter) {
        controller.enqueue(encoder.encode(sse({ type: 'error', error: `Adapter introuvable: ${decision.provider}` })));
        controller.close();
        return;
      }

      const sourcesBlock = search.results.length
        ? search.results.map((r, i) => `[${i + 1}] ${r.title}\nURL: ${r.url}\nExtrait: ${r.snippet}`).join('\n\n')
        : 'Aucune source web disponible.';

      const system = `Tu es ALDETIC Deep Research. Produis un rapport honnête, structuré et sourcé.
Règles:
- N'invente jamais de faits ni de sources.
- Si les sources web sont absentes ou insuffisantes, dis-le clairement et limite-toi à un plan de recherche / hypothèses à vérifier.
- Quand tu utilises une source fournie, cite-la comme [n].
- Structure: Résumé, Constats, Points à vérifier, Sources.`;
      const user = `Question: ${query}\n\nSources web récupérées (${search.provider ?? 'aucun fournisseur'}):\n${sourcesBlock}`;

      controller.enqueue(encoder.encode(sse({ type: 'meta', model: decision.model, provider: decision.provider })));
      try {
        for await (const chunk of adapter.stream({ model: decision.model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], mode: 'standard' })) {
          controller.enqueue(encoder.encode(sse(chunk)));
          if (chunk.type === 'error' || chunk.type === 'done') break;
        }
      } catch (e) {
        controller.enqueue(encoder.encode(sse({ type: 'error', error: e instanceof Error ? e.message : 'Erreur.' })));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform' } });
}
