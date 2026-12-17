'use client';

import * as React from 'react';
import { AlertCircle, Columns2, Square } from 'lucide-react';
import { Button, Textarea } from '@aldetic/ui';

export interface ComparableModel {
  id: string;
  label: string;
  provider: string;
  status: 'connected' | 'unconfigured' | 'down';
}

type Slot = 'A' | 'B';
interface SlotState {
  text: string;
  error: string | null;
  done: boolean;
}

const EMPTY_SLOT: SlotState = { text: '', error: null, done: false };

export function ModelComparator({ models }: { models: ComparableModel[] }) {
  const connected = React.useMemo(() => models.filter((m) => m.status === 'connected'), [models]);
  const defaults = React.useMemo(() => {
    const pool = connected.length >= 2 ? connected : models;
    return [pool[0]?.id ?? '', pool[1]?.id ?? ''] as const;
  }, [connected, models]);

  const [left, setLeft] = React.useState(defaults[0]);
  const [right, setRight] = React.useState(defaults[1]);
  const [prompt, setPrompt] = React.useState('');
  const [outputs, setOutputs] = React.useState<Record<Slot, SlotState>>({ A: EMPTY_SLOT, B: EMPTY_SLOT });
  const [loading, setLoading] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    setLeft(defaults[0]);
    setRight(defaults[1]);
  }, [defaults]);

  React.useEffect(() => () => abortRef.current?.abort(), []);

  async function run() {
    const value = prompt.trim();
    if (!value || !left || !right || left === right || loading) return;
    setLoading(true);
    setOutputs({ A: EMPTY_SLOT, B: EMPTY_SLOT });
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ prompt: value, models: [left, right], mode: 'standard' }),
      });
      if (!res.body) throw new Error(`Réponse invalide (${res.status})`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(chunk, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';

        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data:'));
          if (!line) continue;
          let evt: { type?: string; slot?: string; text?: string; error?: string };
          try {
            evt = JSON.parse(line.slice(5).trim()) as typeof evt;
          } catch {
            continue;
          }
          const slot: Slot | null = evt.slot === 'A' || evt.slot === 'B' ? evt.slot : null;
          if (!slot) continue;

          setOutputs((prev) => {
            const current = prev[slot];
            if (evt.type === 'text' && evt.text) {
              return { ...prev, [slot]: { ...current, text: current.text + evt.text } };
            }
            if (evt.type === 'error' && evt.error) {
              return { ...prev, [slot]: { ...current, error: evt.error ?? 'Erreur.' } };
            }
            if (evt.type === 'done') {
              return { ...prev, [slot]: { ...current, done: true } };
            }
            return prev;
          });
        }
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        const message = error instanceof Error ? error.message : 'Erreur réseau.';
        setOutputs({ A: { ...EMPTY_SLOT, error: message }, B: { ...EMPTY_SLOT, error: message } });
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[16px] font-medium text-[var(--text-0)]"><Columns2 size={16} className="text-[var(--accent)]" />Comparateur</h2>
        <span className="text-[12px] text-[var(--text-2)]">Deux appels réels en parallèle · aucun vote enregistré</span>
      </div>

      {connected.length < 2 && (
        <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--text-1)]">
          <AlertCircle size={15} className="text-[var(--warning)]" />
          Moins de deux fournisseurs connectés : les modèles non configurés renverront une erreur explicite, sans réponse simulée.
        </div>
      )}

      <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-[12px] text-[var(--text-2)]">
            Modèle A
            <select value={left} onChange={(e) => setLeft(e.target.value)} className="mt-1 h-9 w-full rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 text-[13px] text-[var(--text-0)]">
              {models.map((m) => <option key={m.id} value={m.id}>{m.label} ({m.status})</option>)}
            </select>
          </label>
          <label className="text-[12px] text-[var(--text-2)]">
            Modèle B
            <select value={right} onChange={(e) => setRight(e.target.value)} className="mt-1 h-9 w-full rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 text-[13px] text-[var(--text-0)]">
              {models.map((m) => <option key={m.id} value={m.id}>{m.label} ({m.status})</option>)}
            </select>
          </label>
        </div>
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Posez la même question aux deux modèles..."
          className="mt-3 min-h-[88px]"
          disabled={loading}
        />
        <div className="mt-3 flex justify-end">
          {loading
            ? <Button variant="secondary" size="sm" onClick={() => abortRef.current?.abort()}><Square size={14} />Arrêter</Button>
            : <Button variant="primary" size="sm" onClick={() => void run()} disabled={!prompt.trim() || !left || !right || left === right}>Comparer</Button>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {(['A', 'B'] as const).map((slot) => {
          const modelId = slot === 'A' ? left : right;
          const model = models.find((m) => m.id === modelId);
          const output = outputs[slot];
          return (
            <div key={slot} className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-[var(--text-0)]">{model?.label ?? modelId ?? `Modèle ${slot}`}</span>
                <span className="text-[11px] uppercase tracking-[0.05em] text-[var(--text-2)]">{slot}</span>
              </div>
              <div className={`min-h-[200px] whitespace-pre-wrap text-[13px] leading-6 ${output.error ? 'text-[var(--danger)]' : 'text-[var(--text-1)]'}`}>
                {output.error ?? (output.text || (loading ? 'Génération en cours...' : 'La réponse apparaîtra ici.'))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
