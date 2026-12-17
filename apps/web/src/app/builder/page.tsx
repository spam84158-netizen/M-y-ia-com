'use client';

import * as React from 'react';
import { Square, Download, Hammer, AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Textarea } from '@aldetic/ui';

type Msg = { id: string; role: 'user' | 'assistant'; content: string; error?: boolean; model?: string };
type ModelRow = { id: string; label: string; provider: string; status: 'connected' | 'unconfigured' | 'down' };

const SYSTEM_PROMPT = `Tu es ALDETIC Builder. Génère un projet clair et exécutable sous forme de fichiers.
Format de sortie OBLIGATOIRE:
- Un court résumé.
- Puis pour chaque fichier:
## FILE: chemin/du/fichier
\`\`\`lang
contenu
\`\`\`
Contraintes: pas de faux tests/exécutions, pas de secrets, code réaliste. Si un service externe manque, marque-le BLOQUÉ dans le README.`;

function parseFiles(text: string): Array<{ path: string; content: string }> {
  const files: Array<{ path: string; content: string }> = [];
  const re = /## FILE:\s*(.+?)\n```[\w-]*\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const path = m[1]?.trim();
    const content = m[2];
    if (path && content !== undefined) files.push({ path, content: content.replace(/\n$/, '') });
  }
  return files;
}

export default function BuilderPage() {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState('Crée une landing page Next.js simple pour ALDETIC IA avec une section hero et une section fonctionnalités.');
  const [loading, setLoading] = React.useState(false);
  const [models, setModels] = React.useState<ModelRow[]>([]);
  const [selectedModel, setSelectedModel] = React.useState('');
  const [files, setFiles] = React.useState<Array<{ path: string; content: string }>>([]);
  const [active, setActive] = React.useState(0);
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => { (async () => {
    try {
      const res = await fetch('/api/models', { cache: 'no-store' }); const data = await res.json() as { models?: ModelRow[] };
      const rows = data.models ?? []; setModels(rows); setSelectedModel((rows.find((m) => m.status === 'connected') ?? rows[0])?.id ?? '');
    } catch {
      // models endpoint unavailable; keep empty state
    }
  })(); }, []);

  async function onSend() {
    const text = input.trim(); if (!text || loading) return;
    const user: Msg = { id: crypto.randomUUID(), role: 'user', content: text };
    const asstId = crypto.randomUUID();
    const history = messages;
    setMessages([...history, user, { id: asstId, role: 'assistant', content: '' }]); setInput(''); setLoading(true);
    const controller = new AbortController(); abortRef.current = controller;
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal, body: JSON.stringify({ model: selectedModel || undefined, task: 'code', mode: 'standard', messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history.map((m) => ({ role: m.role, content: m.content })), { role: 'user', content: text }] }) });
      if (!res.body) throw new Error(`Réponse invalide (${res.status})`);
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buffer = '';
      while (true) {
        const { value, done } = await reader.read(); if (done) break;
        buffer += dec.decode(value, { stream: true }); const parts = buffer.split('\n\n'); buffer = parts.pop() ?? '';
        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data:')); if (!line) continue;
          let evt: { type?: string; text?: string; error?: string; model?: string; hint?: string }; try { evt = JSON.parse(line.slice(5).trim()) as typeof evt; } catch { continue; }
          if (evt.type === 'meta' && evt.model) setMessages((p) => p.map((m) => m.id === asstId ? { ...m, model: evt.model } : m));
          else if (evt.type === 'text' && evt.text) setMessages((p) => p.map((m) => m.id === asstId ? { ...m, content: m.content + evt.text } : m));
          else if (evt.type === 'error') setMessages((p) => p.map((m) => m.id === asstId ? { ...m, error: true, content: [evt.error, evt.hint].filter(Boolean).join('\n') } : m));
        }
      }
    } catch (e) { if ((e as Error).name !== 'AbortError') setMessages((p) => p.map((m) => m.id === asstId ? { ...m, error: true, content: e instanceof Error ? e.message : 'Erreur' } : m)); }
    finally { setLoading(false); abortRef.current = null; }
  }

  React.useEffect(() => {
    const last = [...messages].reverse().find((m) => m.role === 'assistant' && m.content.includes('## FILE:'));
    if (last) { const parsed = parseFiles(last.content); if (parsed.length) { setFiles(parsed); setActive(0); } }
  }, [messages]);

  function downloadActive() {
    const f = files[active]; if (!f) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.content], { type: 'text/plain;charset=utf-8' })); a.download = f.path.split('/').pop() || 'file.txt'; a.click();
  }

  const connected = models.filter((m) => m.status === 'connected').length;

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 py-4 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Créer</p>
            <h1 className="mt-1 text-[20px] font-semibold text-[var(--text-0)]">AI Builder</h1>
            <p className="mt-1 text-[13px] text-[var(--text-1)]">Génération de structure projet via IA réelle. Export local des fichiers. Déploiement/exécution automatique: BLOQUÉ (pas de sandbox/deploy connecté).</p>
          </div>
          <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)} className="h-9 max-w-[260px] rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 text-[13px] text-[var(--text-0)]">
            {models.length === 0 && <option>Aucun modèle</option>}
            {models.map((m) => <option key={m.id} value={m.id}>{m.label}{m.status !== 'connected' ? ` (${m.status})` : ''}</option>)}
          </select>
        </div>
        {models.length > 0 && connected === 0 && <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--text-1)]"><AlertCircle size={16} className="text-[var(--warning)]" />Aucun fournisseur IA connecté. Ajoutez une clé API serveur pour générer un projet.</div>}
        <div className="grid min-h-[70dvh] gap-4 lg:grid-cols-[420px_minmax(0,1fr)]">
          <div className="flex flex-col rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)]">
            <div className="border-b border-[var(--line)] px-4 py-3 text-[13px] font-medium text-[var(--text-0)]">Brief</div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.filter((m) => m.role === 'user').map((m) => <div key={m.id} className="rounded-[10px] bg-[var(--bg-3)] px-3 py-2 text-[13px] text-[var(--text-0)]">{m.content}</div>)}
              {messages.filter((m) => m.role === 'assistant').slice(-1).map((m) => <div key={m.id} className={`text-[13px] leading-6 whitespace-pre-wrap ${m.error ? 'text-[var(--danger)]' : 'text-[var(--text-1)]'}`}>{m.error ? m.content : (m.content.split('## FILE:')[0] || (loading ? 'Génération...' : ''))}</div>)}
              {messages.length === 0 && <div className="text-[13px] leading-6 text-[var(--text-2)]">Décrivez le projet à générer. Le builder demandera au modèle un plan + des fichiers au format structuré.</div>}
            </div>
            <div className="border-t border-[var(--line)] p-3">
              <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[120px]" placeholder="Décrivez le projet..." disabled={loading} />
              <div className="mt-2 flex justify-end">{loading ? <Button variant="secondary" size="sm" onClick={() => abortRef.current?.abort()}><Square size={14} />Arrêter</Button> : <Button variant="primary" size="sm" onClick={() => void onSend()} disabled={!input.trim()}><Hammer size={14} />Générer</Button>}</div>
            </div>
          </div>
          <div className="flex min-h-[420px] flex-col rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)]">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <div className="text-[13px] font-medium text-[var(--text-0)]">Fichiers générés ({files.length})</div>
              <Button variant="secondary" size="sm" onClick={downloadActive} disabled={!files[active]}><Download size={14} />Télécharger</Button>
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]">
              <div className="border-b border-[var(--line)] p-2 md:border-b-0 md:border-r">
                {files.length === 0 ? <div className="p-3 text-[12px] text-[var(--text-2)]">Aucun fichier parsé pour le moment.</div> : files.map((f, i) => (
                  <button key={f.path + i} onClick={() => setActive(i)} className={`block w-full truncate rounded-[6px] px-3 py-2 text-left font-[family-name:var(--font-geist-mono)] text-[12px] ${i === active ? 'bg-[var(--accent-soft)] text-[var(--text-0)]' : 'text-[var(--text-1)] hover:bg-[var(--bg-3)]'}`}>{f.path}</button>
                ))}
              </div>
              <div className="min-h-[300px] p-3">
                <pre className="h-full min-h-[300px] overflow-auto rounded-[8px] border border-[var(--line)] bg-[var(--bg-0)] p-4 font-[family-name:var(--font-geist-mono)] text-[12px] leading-6 text-[var(--text-0)]"><code>{files[active]?.content ?? '// Les fichiers générés apparaîtront ici.'}</code></pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
