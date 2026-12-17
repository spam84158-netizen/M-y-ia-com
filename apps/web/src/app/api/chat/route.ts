import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { createAdapter, routeModel } from '@aldetic/ai';

export const runtime = 'nodejs';

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['system', 'user', 'assistant']),
        content: z.string().min(1).max(20000),
      }),
    )
    .min(1)
    .max(100),
  model: z.string().optional(),
  mode: z.enum(['standard', 'libre']).default('standard'),
  temperature: z.number().min(0).max(2).optional(),
});

function sse(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return new Response(sse({ type: 'error', error: 'Requête invalide.', issues: parsed.error.flatten() }), {
      status: 400,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }

  const { messages, model: requestedModel, mode, temperature } = parsed.data;

  // Mode Libre is not publicly enabled in this build: keep the guard explicit.
  if (mode === 'libre') {
    return new Response(
      sse({
        type: 'error',
        error:
          'Mode Libre BLOQUÉ: conditions d’accès non configurées (abonnement, âge, consentement, fournisseur mature_allowed). Voir docs/LIVRE.md §6.',
      }),
      { status: 403, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } },
    );
  }

  const decision = routeModel(
    {
      task: 'chat',
      quality: 'balanced',
      mode,
      requestedModel,
    },
    process.env,
  );

  if (!decision.provider || !decision.model) {
    return new Response(
      sse({
        type: 'error',
        error: decision.reason,
        hint:
          'Ajoutez une clé fournisseur dans les variables d’environnement (ex: OPENAI_API_KEY, GOOGLE_API_KEY, GROQ_API_KEY) puis redémarrez.',
      }),
      { status: 503, headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } },
    );
  }

  const adapter = createAdapter(decision.provider);
  if (!adapter) {
    return new Response(sse({ type: 'error', error: `Adapter introuvable pour ${decision.provider}.` }), {
      status: 500,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(
        encoder.encode(
          sse({ type: 'meta', model: decision.model, provider: decision.provider, reason: decision.reason }),
        ),
      );
      try {
        for await (const chunk of adapter.stream({
          model: decision.model,
          messages,
          temperature,
          mode,
        })) {
          controller.enqueue(encoder.encode(sse(chunk)));
          if (chunk.type === 'error' || chunk.type === 'done') break;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Erreur inconnue.';
        controller.enqueue(encoder.encode(sse({ type: 'error', error: message })));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
