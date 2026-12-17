'use client';

import * as React from 'react';
import { AlertCircle, ArrowDown, LoaderCircle, Play, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Input, Textarea } from '@aldetic/ui';
import { createWorkflow, type Workflow, type WorkflowStep } from '@/lib/workflow/schema';

type RunEvent =
  | { type: 'meta' | 'error'; error?: string; model?: string; provider?: string }
  | { type: 'step'; id: string; label: string; output: string }
  | { type: 'done'; output: string };

function newStep(kind: WorkflowStep['kind']): WorkflowStep {
  const id = crypto.randomUUID();
  if (kind === 'input') return { id, kind, label: 'Entrée', value: '' };
  if (kind === 'template') return { id, kind, label: 'Template', template: '{{input}}' };
  if (kind === 'ai') return { id, kind, label: 'Étape IA', prompt: 'Résume le texte suivant.' };
  return { id, kind, label: 'Sortie' };
}

export function WorkflowStudio() {
  const [workflow, setWorkflow] = React.useState<Workflow>(() => createWorkflow('Workflow sans titre'));
  const [logs, setLogs] = React.useState<string[]>([]);
  const [output, setOutput] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function updateStep(id: string, patch: Partial<WorkflowStep>) {
    setWorkflow((current) => ({
      ...current,
      steps: current.steps.map((step) => (step.id === id ? ({ ...step, ...patch } as WorkflowStep) : step)),
    }));
  }

  async function run() {
    setBusy(true);
    setError(null);
    setLogs([]);
    setOutput('');
    try {
      const response = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflow }),
      });
      if (!response.ok || !response.body) throw new Error(`Erreur ${response.status}`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';
        for (const frame of frames) {
          const line = frame.split('\n').find((item) => item.startsWith('data: '));
          if (!line) continue;
          const event = JSON.parse(line.slice(6)) as RunEvent;
          if (event.type === 'error') setError(event.error ?? 'Erreur du workflow.');
          if (event.type === 'step') {
            setLogs((current) => [...current, `${event.label} : ${event.output}`]);
            setOutput(event.output);
          }
          if (event.type === 'done') setOutput(event.output);
        }
      }
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : 'Erreur inconnue.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Automatiser</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Workflow Studio</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Exécution séquentielle réelle des étapes. Les étapes IA utilisent le gateway IA configuré ; sans clé, elles sont explicitement BLOQUÉES.
          </p>
        </div>

        <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              value={workflow.name}
              onChange={(event) => setWorkflow((current) => ({ ...current, name: event.target.value }))}
              aria-label="Nom du workflow"
              className="max-w-xs"
            />
            <Button onClick={() => void run()} disabled={busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Play className="size-4" />} Exécuter
            </Button>
          </div>

          <div className="mt-6 space-y-3">
            {workflow.steps.map((step, index) => (
              <div key={step.id}>
                <div className="rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-[family-name:var(--font-geist-mono)] text-[12px] text-[var(--text-2)]">{String(index + 1).padStart(2, '0')}</span>
                      <Input
                        value={step.label}
                        onChange={(event) => updateStep(step.id, { label: event.target.value })}
                        aria-label={`Nom de l’étape ${index + 1}`}
                        className="max-w-xs"
                      />
                      <span className="text-[11px] text-[var(--text-2)]">{step.kind}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWorkflow((current) => ({ ...current, steps: current.steps.filter((item) => item.id !== step.id) }))}
                      className="text-[var(--text-2)] hover:text-[var(--danger)]"
                      aria-label={`Supprimer l’étape ${index + 1}`}
                      disabled={workflow.steps.length <= 2}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  {step.kind === 'input' && (
                    <Textarea className="mt-3 min-h-20 resize-y" value={step.value} onChange={(event) => updateStep(step.id, { value: event.target.value })} placeholder="Texte d’entrée réel" aria-label="Valeur d’entrée" />
                  )}
                  {step.kind === 'template' && (
                    <Input className="mt-3" value={step.template} onChange={(event) => updateStep(step.id, { template: event.target.value })} placeholder={'Utilisez {{input}}'} aria-label="Template" />
                  )}
                  {step.kind === 'ai' && (
                    <Textarea className="mt-3 min-h-20 resize-y" value={step.prompt} onChange={(event) => updateStep(step.id, { prompt: event.target.value })} placeholder="Instruction pour le modèle" aria-label="Instruction IA" />
                  )}
                  {step.kind === 'output' && <p className="mt-3 text-[12px] text-[var(--text-2)]">Renvoie l’état courant sans transformation.</p>}
                </div>
                {index < workflow.steps.length - 1 && <div className="flex justify-center py-2 text-[var(--text-2)]"><ArrowDown className="size-4" /></div>}
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(['input', 'template', 'ai', 'output'] as const).map((kind) => (
              <Button key={kind} variant="secondary" onClick={() => setWorkflow((current) => ({ ...current, steps: [...current.steps, newStep(kind)] }))}>
                <Plus className="size-4" /> Ajouter {kind}
              </Button>
            ))}
          </div>
        </section>

        {error && <p className="flex gap-2 text-[12px] leading-6 text-[var(--danger)]"><AlertCircle className="mt-1 size-4 shrink-0" /> {error}</p>}

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Journal d’exécution</h2>
            <div className="mt-3 space-y-2">
              {logs.length === 0 && <p className="text-[12px] text-[var(--text-2)]">Aucune exécution pour le moment.</p>}
              {logs.map((line, index) => (
                <p key={index} className="break-words border-l-2 border-[var(--line-strong)] pl-3 font-[family-name:var(--font-geist-mono)] text-[11px] leading-5 text-[var(--text-1)]">{line}</p>
              ))}
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Sortie finale</h2>
            <p className="mt-3 whitespace-pre-wrap break-words text-[13px] leading-7 text-[var(--text-1)]">
              {output || 'Aucune sortie produite.'}
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
