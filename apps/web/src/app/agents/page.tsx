'use client';

import * as React from 'react';
import { Bot, Square, Play, AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Textarea } from '@aldetic/ui';

const TEMPLATES = [
  { name: 'Agent Code', prompt: 'Analyse ce besoin, propose une architecture, puis génère les fichiers principaux et la checklist de tests: ...' },
  { name: 'Agent Recherche', prompt: 'Recherche et synthétise les options officielles pour ... avec contraintes, coûts, et risques.' },
  { name: 'Agent Produit', prompt: 'Transforme cette idée en spécification produit MVP, parcours utilisateur, et plan d’implémentation: ...' },
];

export default function AgentsPage() {
  const [objective, setObjective] = React.useState(TEMPLATES[0]?.prompt ?? '');
  const [output, setOutput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [model, setModel] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [connected, setConnected] = React.useState<number | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => { (async () => {
    try { const r = await fetch('/api/models'); const d = await r.json() as { providers?: Array<{status:string}> }; setConnected((d.providers ?? []).filter((p) => p.status === 'connected').length); } catch { setConnected(null); }
  })(); }, []);

  async function run() {
    const text = objective.trim(); if (!text || loading) return;
    setLoading(true); setOutput(''); setError(null); setModel(null);
    const controller = new AbortController(); abortRef.current = controller;
    try {
      const res = await fetch('/api/agents/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal, body: JSON.stringify({ objective: text, mode: 'standard' }) });
      if (!res.body) throw new Error(`Réponse invalide (${res.status})`);
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buffer = '';
      while (true) {
        const { value, done } = await reader.read(); if (done) break;
        buffer += dec.decode(value, { stream: true }); const parts = buffer.split('\n\n'); buffer = parts.pop() ?? '';
        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data:')); if (!line) continue;
          let evt: { type?: string; text?: string; error?: string; model?: string; hint?: string };
          try { evt = JSON.parse(line.slice(5).trim()) as typeof evt; } catch { continue; }
          if (evt.type === 'meta' && evt.model) setModel(evt.model);
          if (evt.type === 'text' && evt.text) setOutput((p) => p + evt.text);
          if (evt.type === 'error') setError([evt.error, evt.hint].filter(Boolean).join('\n'));
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError(e instanceof Error ? e.message : 'Erreur.');
    } finally { setLoading(false); abortRef.current = null; }
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Intelligence</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Agent Studio</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">Exécution d’agents via le gateway IA réel. Aucune action externe n’est inventée: les limites (clés, sandbox, deploy, DB) sont signalées dans la sortie.</p>
        </div>

        {connected === 0 && <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--text-1)]"><AlertCircle size={16} className="text-[var(--warning)]" />Aucun fournisseur IA connecté. L’agent est BLOQUÉ sans clé API serveur.</div>}

        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
            <div className="mb-3 text-[13px] font-medium text-[var(--text-0)]">Modèles d’agent</div>
            <div className="space-y-2">
              {TEMPLATES.map((t) => (
                <button key={t.name} onClick={() => setObjective(t.prompt)} className="w-full rounded-[8px] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-3 text-left hover:border-[var(--line-strong)]">
                  <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-0)]"><Bot size={14} className="text-[var(--accent)]" />{t.name}</div>
                  <div className="mt-1 line-clamp-2 text-[12px] leading-5 text-[var(--text-2)]">{t.prompt}</div>
                </button>
              ))}
            </div>
            <div className="mt-4 border-t border-[var(--line)] pt-4 text-[12px] leading-6 text-[var(--text-2)]">
              Capacités réelles: génération plan/texte/code via modèle connecté. BLOQUÉ sans clé: exécution shell, navigateur, déploiement, DB, paiements.
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
            <label className="mb-2 block text-[13px] font-medium text-[var(--text-0)]">Objectif</label>
            <Textarea value={objective} onChange={(e) => setObjective(e.target.value)} className="min-h-[140px]" disabled={loading} />
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="text-[12px] text-[var(--text-2)]">{model ? `Modèle: ${model}` : 'Le modèle sera choisi par le routeur.'}</div>
              {loading ? <Button variant="secondary" onClick={() => abortRef.current?.abort()}><Square size={14} />Arrêter</Button> : <Button variant="primary" onClick={() => void run()} disabled={!objective.trim()}><Play size={14} />Lancer l’agent</Button>}
            </div>
            <div className="mt-4 border-t border-[var(--line)] pt-4">
              <div className="mb-2 text-[13px] font-medium text-[var(--text-0)]">Sortie</div>
              <pre className="min-h-[260px] whitespace-pre-wrap rounded-[8px] border border-[var(--line)] bg-[var(--bg-0)] p-4 text-[13px] leading-6 text-[var(--text-1)]">{error ? <span className="text-[var(--danger)]">{error}</span> : (output || (loading ? 'Exécution en cours...' : 'La sortie de l’agent apparaîtra ici.'))}</pre>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
