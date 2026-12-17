import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { createAdapter, getModelDef, listModelsWithStatus, moderateInput, moderateOutput } from '@aldetic/ai';

export const runtime = 'nodejs';

const schema = z.object({
  prompt: z.string().min(3).max(4000),
  models: z
    .array(z.string().min(1))
    .length(2)
    .refine((ids) => ids[0] !== ids[1], { message: 'Les deux modèles doivent être différents.' }),
  mode: z.enum(['standard', 'libre']).default('standard'),
});

function sse(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

type Slot = 'A' | 'B';

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new Response(sse({ type: 'error', error: 'Requête invalide (deux modèles distincts requis).' }), {
      status: 400,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }

  const { prompt, models, mode } = parsed.data;
  const mod = moderateInput(prompt, mode);
  if (!mod.allowed) {
    return new Response(sse({ type: 'error', error: mod.reason ?? 'Contenu bloqué.' }), {
      status: 400,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }
  if (mode === 'libre') {
    return new Response(sse({ type: 'error', error: 'Mode Libre BLOQUÉ (conditions non vérifiées).' }), {
      status: 403,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }

  const byId = listModelsWithStatus(process.env);
  const entries = models.map((id) => ({ id, def: getModelDef(id), status: byId.find((m) => m.id === id)?.status }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (data: unknown) => controller.enqueue(encoder.encode(sse(data)));

      send({
        type: 'meta',
        models: entries.map((entry, index) => ({ slot: index === 0 ? 'A' : 'B', id: entry.id, status: entry.status ?? 'inconnu' })),
        note: 'Aucun vote n’est enregistré : le stockage d’arène nécessite une base sécurisée.',
      });

      await Promise.allSettled(entries.map(async (entry, index) => {
        const slot: Slot = index === 0 ? 'A' : 'B';
        if (!entry.def || entry.status !== 'connected') {
          send({
            type: 'error',
            slot,
            model: entry.id,
            error: `Modèle non connecté (${entry.status ?? 'inconnu'}). Configurez la clé du fournisseur correspondante.`,
          });
          return;
        }

        const adapter = createAdapter(entry.def.provider);
        if (!adapter) {
          send({ type: 'error', slot, model: entry.id, error: 'Adapter introuvable.' });
          return;
        }

        let fullText = '';
        try {
          for await (const chunk of adapter.stream({
            model: entry.id,
            messages: [{ role: 'user', content: prompt }],
            mode: 'standard',
          })) {
            if (chunk.type === 'text' && chunk.text) {
              fullText += chunk.text;
              const outMod = moderateOutput(fullText, mode);
              if (!outMod.allowed) {
                send({ type: 'error', slot, model: entry.id, error: outMod.reason ?? 'Sortie bloquée.' });
                break;
              }
            }
            send({ ...chunk, slot, model: entry.id });
            if (chunk.type === 'error' || chunk.type === 'done') break;
          }
        } catch (error) {
          send({
            type: 'error',
            slot,
            model: entry.id,
            error: error instanceof Error ? error.message : 'Erreur fournisseur.',
          });
        }
      }));

      send({ type: 'done' });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform' },
  });
}
