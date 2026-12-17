import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { createAdapter, moderateInput, routeModel } from '@aldetic/ai';

export const runtime = 'nodejs';

const schema = z.object({
  objective: z.string().min(5).max(4000),
  model: z.string().optional(),
  mode: z.enum(['standard', 'libre']).default('standard'),
});

function sse(data: unknown) { return `data: ${JSON.stringify(data)}\n\n`; }

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new Response(sse({ type: 'error', error: 'Requête invalide.' }), { status: 400, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
  }
  const { objective, model, mode } = parsed.data;
  const mod = moderateInput(objective, mode);
  if (!mod.allowed) return new Response(sse({ type: 'error', error: mod.reason ?? 'Bloqué.' }), { status: 400, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
  if (mode === 'libre') return new Response(sse({ type: 'error', error: 'Mode Libre BLOQUÉ (non configuré).' }), { status: 403, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });

  const decision = routeModel({ task: 'reasoning', quality: 'balanced', mode, requestedModel: model }, process.env);
  if (!decision.provider || !decision.model) {
    return new Response(sse({ type: 'error', error: decision.reason, hint: 'Configurez une clé fournisseur IA.' }), { status: 503, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
  }
  const adapter = createAdapter(decision.provider);
  if (!adapter) return new Response(sse({ type: 'error', error: 'Adapter introuvable.' }), { status: 500, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(sse({ type: 'meta', model: decision.model, provider: decision.provider })));
      const system = `Tu es ALDETIC Agent. Tu travailles de manière autonome mais honnête.
Retourne un plan puis l'exécution en format clair:
## PLAN
- étapes numérotées
## EXÉCUTION
- résultat par étape
## LIMITES
- ce qui est bloqué / nécessite une clé / ne peut pas être vérifié
N'invente jamais d'accès, d'exécution de code, de résultats de tests ou de sources.`;
      try {
        for await (const chunk of adapter.stream({
          model: decision.model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: `Objectif:\n${objective}` },
          ],
          mode: 'standard',
        })) {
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
