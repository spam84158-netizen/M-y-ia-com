import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { createAdapter, moderateInput, routeModel } from '@aldetic/ai';
import { usageStore } from '@/lib/analytics/store';
import { renderTemplate, workflowSchema } from '@/lib/workflow/schema';

export const runtime = 'nodejs';

const requestSchema = z.object({ workflow: workflowSchema });

function sse(data: unknown) { return `data: ${JSON.stringify(data)}\n\n`; }

/** Exécute uniquement les étapes template et IA via le gateway IA existant. */
export async function POST(req: NextRequest) {
  const started = Date.now();
  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    usageStore.record({ type: 'workflow.run', source: 'web', ok: false, durationMs: Date.now() - started, detail: 'Workflow invalide' });
    return new Response(sse({ type: 'error', error: 'Workflow invalide.' }), {
      status: 400,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    });
  }

  const encoder = new TextEncoder();
  let recorded = false;
  const record = (ok: boolean, detail: string) => {
    if (recorded) return;
    recorded = true;
    usageStore.record({ type: 'workflow.run', source: 'web', ok, durationMs: Date.now() - started, detail: detail.slice(0, 200) });
  };
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let state = '';
      const send = (data: unknown) => {
        const event = data as { type?: string; error?: string };
        if (event.type === 'error') record(false, event.error ?? 'Erreur du workflow');
        if (event.type === 'done') record(true, 'Workflow terminé');
        controller.enqueue(encoder.encode(sse(data)));
      };
      try {
        for (const step of parsed.data.workflow.steps) {
          if (moderateInput(step.label, 'standard').allowed === false) {
            send({ type: 'error', error: `Étape refusée par la modération : ${step.label}` });
            break;
          }
          if (step.kind === 'input') {
            const mod = moderateInput(step.value, 'standard');
            if (!mod.allowed) {
              send({ type: 'error', error: mod.reason ?? 'Entrée refusée par la modération.' });
              break;
            }
            state = step.value;
            send({ type: 'step', id: step.id, label: step.label, output: state });
            continue;
          }
          if (step.kind === 'template') {
            const value = renderTemplate(step.template, state);
            const mod = moderateInput(value, 'standard');
            if (!mod.allowed) {
              send({ type: 'error', error: mod.reason ?? 'Template refusé par la modération.' });
              break;
            }
            state = value;
            send({ type: 'step', id: step.id, label: step.label, output: state });
            continue;
          }
          if (step.kind === 'output') {
            send({ type: 'step', id: step.id, label: step.label, output: state });
            send({ type: 'done', output: state });
            continue;
          }

          const input = `${step.prompt}\n\nEntrée courante:\n${state}`.slice(0, 8000);
          const decision = routeModel(
            { task: 'reasoning', quality: 'balanced', mode: 'standard', requestedModel: step.model },
            process.env,
          );
          if (!decision.provider || !decision.model) {
            send({ type: 'error', error: `BLOQUÉ : ${decision.reason}`, stepId: step.id });
            break;
          }
          const adapter = createAdapter(decision.provider);
          if (!adapter) {
            send({ type: 'error', error: 'Adaptateur IA introuvable.', stepId: step.id });
            break;
          }
          const result = await adapter.complete({
            model: decision.model,
            messages: [
              { role: 'system', content: 'Tu es une étape de workflow. Réponds uniquement avec le résultat demandé, sans inventer d’exécution externe.' },
              { role: 'user', content: input },
            ],
            mode: 'standard',
          });
          state = result.text;
          send({ type: 'step', id: step.id, label: step.label, output: state, model: result.model, provider: result.provider });
        }
      } catch (error) {
        send({ type: 'error', error: error instanceof Error ? error.message : 'Erreur inconnue.' });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform' },
  });
}
