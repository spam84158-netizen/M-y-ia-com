'use client';

import * as React from 'react';
import { Send, Square, Copy, Download, FileCode2, AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Textarea, Input } from '@aldetic/ui';
import { cn } from '@/lib/cn';

type Role = 'user' | 'assistant';
interface Msg { id: string; role: Role; content: string; model?: string; error?: boolean; }
type ModelRow = { id: string; label: string; provider: string; status: 'connected' | 'unconfigured' | 'down' };

const SYSTEM_PROMPT = `Tu es ALDETIC Code, un assistant de programmation. Réponds de façon précise et pratique.
- Quand tu fournis du code, mets-le dans un bloc markdown avec le langage.
- Explique brièvement les choix importants.
- Si une information manque, dis-le clairement.
- Ne prétends pas avoir exécuté du code ou des tests si ce n'est pas le cas.`;

function extractCode(text: string): string {
  const match = text.match(/```[\w-]*\n([\s\S]*?)```/);
  return match?.[1]?.trim() ?? text;
}

export default function CodePage() {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [models, setModels] = React.useState<ModelRow[]>([]);
  const [selectedModel, setSelectedModel] = React.useState('');
  const [editor, setEditor] = React.useState('// Le code généré ou édité apparaît ici.\n');
  const [filename, setFilename] = React.useState('main.ts');
  const abortRef = React.useRef<AbortController | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/models', { cache: 'no-store' });
        const data = (await res.json()) as { models?: ModelRow[] };
        const rows = data.models ?? [];
        setModels(rows);
        const first = rows.find((m) => m.status === 'connected') ?? rows[0];
        setSelectedModel(first?.id ?? '');
      } catch { /* ignore */ }
    })();
  }, []);
  React.useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [messages]);

  const connectedModels = models.filter((m) => m.status === 'connected');

  async function onSend() {
    const text = input.trim();
    if (!text || loading) return;
    const userMsg: Msg = { id: crypto.randomUUID(), role: 'user', content: text };
    const assistantId = crypto.randomUUID();
    const history = messages;
    setMessages([...history, userMsg, { id: assistantId, role: 'assistant', content: '' }]);
    setInput('');
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: selectedModel || undefined,
          task: 'code',
          mode: 'standard',
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history.map((m) => ({ role: m.role, content: m.content })), { role: 'user', content: text }],
        }),
      });
      if (!res.body) throw new Error(`Réponse invalide (${res.status})`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';
        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data:'));
          if (!line) continue;
          let evt: { type?: string; text?: string; error?: string; model?: string; hint?: string };
          try { evt = JSON.parse(line.slice(5).trim()); } catch { continue; }
          if (evt.type === 'meta' && evt.model) setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, model: evt.model } : m));
          else if (evt.type === 'text' && evt.text) setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: m.content + evt.text } : m));
          else if (evt.type === 'error') setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: [evt.error, evt.hint].filter(Boolean).join('\n') || 'Erreur.', error: true } : m));
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: e instanceof Error ? e.message : 'Erreur réseau.', error: true } : m));
    } finally { setLoading(false); abortRef.current = null; }
  }

  function applyLastCode() {
    const last = [...messages].reverse().find((m) => m.role === 'assistant' && m.content.includes('```'));
    if (last) setEditor(extractCode(last.content));
  }
  function download() {
    const blob = new Blob([editor], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename || 'code.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 py-4 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Créer</p>
            <h1 className="mt-1 text-[20px] font-semibold text-[var(--text-0)]">AI Code</h1>
            <p className="mt-1 text-[13px] text-[var(--text-1)]">Espace code assisté par IA. Génération réelle via le fournisseur configuré. Exécution sandbox: BLOQUÉE (aucun sandbox configuré).</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[12px] text-[var(--text-2)]" htmlFor="model">Modèle</label>
            <select id="model" value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)} className="h-9 max-w-[260px] rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 text-[13px] text-[var(--text-0)]">
              {models.length === 0 && <option value="">Aucun modèle</option>}
              {connectedModels.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              {models.filter((m) => m.status !== 'connected').map((m) => <option key={m.id} value={m.id}>{m.label} ({m.status})</option>)}
            </select>
          </div>
        </div>

        {models.length > 0 && connectedModels.length === 0 && (
          <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--text-1)]">
            <AlertCircle size={16} className="text-[var(--warning)]" /> Aucun fournisseur connecté. Configurez une clé API serveur pour activer la génération.
          </div>
        )}

        <div className="grid min-h-[70dvh] gap-4 lg:grid-cols-2">
          <div className="flex min-h-[420px] flex-col rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)]">
            <div className="border-b border-[var(--line)] px-4 py-3 text-[13px] font-medium text-[var(--text-0)]">Conversation</div>
            <div ref={listRef} className="flex-1 overflow-y-auto p-4">
              <div className="flex flex-col gap-4">
                {messages.length === 0 && <p className="text-[13px] leading-6 text-[var(--text-2)]">Décrivez le code à générer, corriger ou expliquer. La réponse utilisera le modèle sélectionné.</p>}
                {messages.map((m) => (
                  <div key={m.id} className={cn('text-[13px] leading-6', m.role === 'user' ? 'ml-8 rounded-[12px] bg-[var(--bg-3)] px-3 py-2 text-[var(--text-0)]' : 'text-[var(--text-1)]', m.error && 'text-[var(--danger)]')}>
                    {m.role === 'assistant' && m.model && <div className="mb-1 text-[10px] uppercase tracking-[0.06em] text-[var(--text-2)]">{m.model}</div>}
                    <div className="whitespace-pre-wrap">{m.content || (loading && m.role === 'assistant' ? '…' : '')}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-[var(--line)] p-3">
              <Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void onSend(); } }} placeholder="Ex: crée une fonction TypeScript qui valide un e-mail..." className="min-h-[88px]" disabled={loading} />
              <div className="mt-2 flex items-center justify-between gap-2">
                <Button variant="secondary" size="sm" onClick={applyLastCode} disabled={!messages.some((m) => m.role === 'assistant' && m.content.includes('```'))}><FileCode2 size={14} />Appliquer au code</Button>
                {loading ? <Button variant="secondary" size="sm" onClick={() => abortRef.current?.abort()}><Square size={14} />Arrêter</Button> : <Button variant="primary" size="sm" onClick={() => void onSend()} disabled={!input.trim()}><Send size={14} />Envoyer</Button>}
              </div>
            </div>
          </div>

          <div className="flex min-h-[420px] flex-col rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)]">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-medium text-[var(--text-0)]">Éditeur</span>
                <Input value={filename} onChange={(e) => setFilename(e.target.value)} className="h-8 w-[180px] font-[family-name:var(--font-geist-mono)] text-[12px]" aria-label="Nom du fichier" />
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => void navigator.clipboard.writeText(editor)}><Copy size={14} />Copier</Button>
                <Button variant="secondary" size="sm" onClick={download}><Download size={14} />Télécharger</Button>
              </div>
            </div>
            <div className="flex-1 p-3">
              <textarea value={editor} onChange={(e) => setEditor(e.target.value)} spellCheck={false} className="h-full min-h-[360px] w-full resize-none rounded-[8px] border border-[var(--line)] bg-[var(--bg-0)] p-4 font-[family-name:var(--font-geist-mono)] text-[13px] leading-6 text-[var(--text-0)] outline-none focus:border-[var(--line-strong)]" aria-label="Éditeur de code" />
            </div>
            <div className="border-t border-[var(--line)] px-4 py-3 text-[12px] text-[var(--text-2)]">
              Exécution/sandbox/tests automatiques: <span className="text-[var(--warning)]">BLOQUÉ</span> (sandbox non configuré). L’export de fichier est local.
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
