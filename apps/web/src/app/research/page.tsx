'use client';

import * as React from 'react';
import { Search, Square, ExternalLink, AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Textarea } from '@aldetic/ui';

type Msg = { role: 'user' | 'assistant'; content: string; error?: boolean; model?: string };
type Source = { title: string; url: string; snippet: string; source: string };
type ProviderInfo = { name: string; envVar: string; configured: boolean };

export default function ResearchPage() {
  const [query, setQuery] = React.useState('');
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [sources, setSources] = React.useState<Source[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [providers, setProviders] = React.useState<ProviderInfo[]>([]);
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    void (async () => {
      try {
        const r = await fetch('/api/research');
        const d = (await r.json()) as { providers?: ProviderInfo[] };
        setProviders(d.providers ?? []);
      } catch {
        // ignore
      }
    })();
  }, []);

  async function onRun() {
    const q = query.trim();
    if (!q || loading) return;
    setLoading(true);
    setNotice(null);
    setSources([]);
    const asst: Msg = { role: 'assistant', content: '' };
    setMessages([{ role: 'user', content: q }, asst]);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ query: q, mode: 'standard' }),
      });
      if (!res.body) throw new Error(`Réponse invalide (${res.status})`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += dec.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';
        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data:'));
          if (!line) continue;
          let evt: { type?: string; text?: string; error?: string; model?: string; hint?: string; message?: string; results?: Source[] };
          try {
            evt = JSON.parse(line.slice(5).trim()) as typeof evt;
          } catch {
            continue;
          }
          if (evt.type === 'sources') setSources(evt.results ?? []);
          if (evt.type === 'notice') setNotice(String(evt.message ?? ''));
          if (evt.type === 'meta' && evt.model) {
            setMessages((prev) => {
              const first = prev[0] ?? { role: 'user', content: q };
              const second = prev[1] ?? { role: 'assistant', content: '' };
              return [first, { ...second, role: 'assistant', model: evt.model }];
            });
          }
          if (evt.type === 'text' && evt.text) {
            const chunk = evt.text;
            setMessages((prev) => {
              const first = prev[0] ?? { role: 'user', content: q };
              const second = prev[1] ?? { role: 'assistant', content: '' };
              return [first, { ...second, role: 'assistant', content: (second.content ?? '') + chunk }];
            });
          }
          if (evt.type === 'error') {
            const err = [evt.error, evt.hint].filter(Boolean).join('\n');
            setMessages((prev) => {
              const first = prev[0] ?? { role: 'user', content: q };
              const second = prev[1] ?? { role: 'assistant', content: '' };
              return [first, { ...second, role: 'assistant', error: true, content: err }];
            });
          }
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setMessages([{ role: 'user', content: q }, { role: 'assistant', error: true, content: e instanceof Error ? e.message : 'Erreur' }]);
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  const hasSearch = providers.some((p) => p.configured);
  const assistant = messages.find((m) => m.role === 'assistant');

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Créer</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Deep Research</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">Recherche web + synthèse IA. Les sources ne sont affichées que si un fournisseur de recherche est réellement configuré. Sans clé IA, la synthèse est BLOQUÉE (aucun contenu inventé).</p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
          <div className="mb-3 flex flex-wrap gap-2 text-[12px] text-[var(--text-2)]">
            <span>Fournisseurs recherche:</span>
            {providers.map((p) => <span key={p.envVar} className={p.configured ? 'text-[var(--success)]' : ''}>{p.name} ({p.configured ? 'configuré' : p.envVar})</span>)}
            {providers.length === 0 && <span>Chargement...</span>}
          </div>
          {!hasSearch && providers.length > 0 && <div className="mb-3 flex items-center gap-2 text-[13px] text-[var(--warning)]"><AlertCircle size={15} />Aucun fournisseur de recherche configuré. Le rapport sera généré sans sources web vérifiées (ou bloqué si aucune IA n&apos;est connectée).</div>}
          <Textarea value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Question de recherche..." className="min-h-[96px]" disabled={loading} />
          <div className="mt-3 flex justify-end">
            {loading ? <Button variant="secondary" onClick={() => abortRef.current?.abort()}><Square size={14} />Arrêter</Button> : <Button variant="primary" onClick={() => void onRun()} disabled={!query.trim()}><Search size={14} />Lancer la recherche</Button>}
          </div>
        </div>

        {notice && <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--text-1)]">{notice}</div>}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <div className="mb-4 text-[13px] font-medium text-[var(--text-0)]">Rapport</div>
            {assistant?.model && <div className="mb-2 text-[11px] uppercase tracking-[0.05em] text-[var(--text-2)]">{assistant.model}</div>}
            <div className={`whitespace-pre-wrap text-[14px] leading-7 ${assistant?.error ? 'text-[var(--danger)]' : 'text-[var(--text-1)]'}`}>
              {assistant?.content || (loading ? 'Recherche et synthèse en cours...' : 'Le rapport apparaîtra ici.')}
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <div className="mb-4 text-[13px] font-medium text-[var(--text-0)]">Sources ({sources.length})</div>
            {sources.length === 0 ? <p className="text-[13px] leading-6 text-[var(--text-2)]">Aucune source web récupérée.</p> : (
              <div className="space-y-4">
                {sources.map((s, i) => (
                  <div key={s.url + i} className="text-[13px]">
                    <div className="text-[11px] text-[var(--text-2)]">[{i + 1}] {s.source}</div>
                    <a href={s.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-start gap-1 text-[var(--accent)] hover:underline">
                      <span className="line-clamp-2">{s.title || s.url}</span><ExternalLink size={12} className="mt-0.5 shrink-0" />
                    </a>
                    {s.snippet && <p className="mt-1 line-clamp-4 leading-5 text-[var(--text-2)]">{s.snippet}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
