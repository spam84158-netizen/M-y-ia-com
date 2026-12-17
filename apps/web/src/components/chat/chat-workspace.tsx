'use client';

import * as React from 'react';
import { Send, Square, Bot, AlertCircle, Copy, RotateCcw } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Textarea } from '@aldetic/ui';
import { cn } from '@/lib/cn';

type Role = 'user' | 'assistant';
interface Msg { id: string; role: Role; content: string; model?: string; error?: boolean; }
type ModelRow = { id: string; label: string; provider: string; status: 'connected' | 'unconfigured' | 'down'; contentPolicy: string };

export function ChatWorkspace({
  title,
  subtitle,
  mode,
  initialPrompt,
  task = 'chat',
  placeholder = 'Écrire un message...',
}: {
  title: string;
  subtitle: string;
  mode: 'standard' | 'libre';
  initialPrompt?: string;
  task?: 'chat' | 'code' | 'reasoning' | 'vision';
  placeholder?: string;
}) {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState(initialPrompt ?? '');
  const [loading, setLoading] = React.useState(false);
  const [models, setModels] = React.useState<ModelRow[]>([]);
  const [selectedModel, setSelectedModel] = React.useState<string>('');
  const [modelsError, setModelsError] = React.useState<string | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/models', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { models?: ModelRow[] };
        const rows = data.models ?? [];
        setModels(rows);
        const firstConnected = rows.find((m) => m.status === 'connected');
        setSelectedModel(firstConnected?.id ?? rows[0]?.id ?? '');
      } catch (e) {
        setModelsError(e instanceof Error ? e.message : 'Impossible de charger les modèles.');
      }
    })();
  }, []);

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const connectedModels = models.filter((m) => m.status === 'connected');

  async function sendText(text: string, history: Msg[]) {
    const userMsg: Msg = { id: crypto.randomUUID(), role: 'user', content: text };
    const assistantId = crypto.randomUUID();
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
          mode,
          task,
          messages: [...history, userMsg].map((m) => ({ role: m.role, content: m.content })),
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
          const payload = line.slice(5).trim();
          if (!payload) continue;
          let evt: { type?: string; text?: string; error?: string; model?: string; hint?: string };
          try { evt = JSON.parse(payload); } catch { continue; }
          if (evt.type === 'meta' && evt.model) {
            setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, model: evt.model } : m));
          } else if (evt.type === 'text' && evt.text) {
            setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: m.content + evt.text } : m));
          } else if (evt.type === 'error') {
            const errText = [evt.error, evt.hint].filter(Boolean).join('\n');
            setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: errText || 'Erreur.', error: true } : m));
          }
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        const msg = e instanceof Error ? e.message : 'Erreur réseau.';
        setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: msg, error: true } : m));
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  async function onSend() {
    const text = input.trim();
    if (!text || loading) return;
    await sendText(text, messages);
  }

  async function regenerate() {
    if (loading) return;
    const lastUserIdx = [...messages].map((m, i) => ({ m, i })).reverse().find((x) => x.m.role === 'user');
    if (!lastUserIdx) return;
    const history = messages.slice(0, lastUserIdx.i);
    await sendText(lastUserIdx.m.content, history);
  }

  function onStop() { abortRef.current?.abort(); }

  return (
    <AppShell>
      <div className="mx-auto flex h-[calc(100dvh-3rem)] w-full max-w-[1200px] flex-col px-4 md:px-6">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] py-4">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">{subtitle}</p>
            <h1 className="mt-1 text-[20px] font-semibold tracking-[-0.01em] text-[var(--text-0)]">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-[12px] text-[var(--text-2)]" htmlFor="model-select">Modèle</label>
            <select
              id="model-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="h-9 max-w-[280px] rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 text-[13px] text-[var(--text-0)]"
            >
              {models.length === 0 && <option value="">Aucun modèle chargé</option>}
              {connectedModels.length > 0 && (
                <optgroup label="Connectés">
                  {connectedModels.map((m) => <option key={m.id} value={m.id}>{m.label} · {m.provider}</option>)}
                </optgroup>
              )}
              {models.filter((m) => m.status !== 'connected').length > 0 && (
                <optgroup label="Non configurés">
                  {models.filter((m) => m.status !== 'connected').map((m) => (
                    <option key={m.id} value={m.id}>{m.label} · {m.provider} ({m.status})</option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        </div>

        {modelsError && (
          <div className="mt-4 flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--danger)]/30 bg-[var(--danger)]/5 px-4 py-3 text-[13px] text-[var(--danger)]">
            <AlertCircle size={16} /> {modelsError}
          </div>
        )}

        {connectedModels.length === 0 && !modelsError && models.length > 0 && (
          <div className="mt-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-4 text-[13px] text-[var(--text-1)]">
            <p className="font-medium text-[var(--text-0)]">Aucun fournisseur IA connecté</p>
            <p className="mt-1 leading-6">Cette interface est réelle mais BLOQUÉE sans clé API côté serveur. Ajoutez une clé (ex. <code className="rounded bg-[var(--bg-2)] px-1 font-[family-name:var(--font-geist-mono)] text-[12px]">OPENAI_API_KEY</code>, <code className="rounded bg-[var(--bg-2)] px-1 font-[family-name:var(--font-geist-mono)] text-[12px]">GOOGLE_API_KEY</code>, <code className="rounded bg-[var(--bg-2)] px-1 font-[family-name:var(--font-geist-mono)] text-[12px]">GROQ_API_KEY</code>) puis redémarrez. Aucune réponse fictive ne sera affichée.</p>
          </div>
        )}

        <div ref={listRef} className="flex-1 overflow-y-auto py-6">
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-[760px] flex-col items-center justify-center py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-[12px] border border-[var(--line)] bg-[var(--bg-1)] text-[var(--accent)]">
                <Bot size={22} />
              </div>
              <h2 className="mt-5 font-[family-name:var(--font-instrument-serif)] text-[32px] tracking-[-0.02em] text-[var(--text-0)]">Commencer</h2>
              <p className="mt-3 max-w-[520px] text-[14px] leading-7 text-[var(--text-1)]">Les messages passent par l’API ALDETIC vers le fournisseur configuré. En cas d’absence de clé ou d’erreur fournisseur, le statut réel est affiché.</p>
            </div>
          ) : (
            <div className="mx-auto flex max-w-[760px] flex-col gap-6">
              {messages.map((m) => (
                <div key={m.id} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div className={cn(m.role === 'user' ? 'max-w-[85%] rounded-[16px] rounded-br-[6px] bg-[var(--bg-3)] px-4 py-3 text-[14px] leading-7 text-[var(--text-0)]' : 'w-full text-[14px] leading-7 text-[var(--text-0)]', m.error && 'text-[var(--danger)]')}>
                    {m.role === 'assistant' && m.model && <div className="mb-2 text-[11px] font-medium tracking-[0.04em] text-[var(--text-2)] uppercase">{m.model}</div>}
                    <div className="whitespace-pre-wrap">{m.content || (loading && m.role === 'assistant' ? <span className="text-[var(--text-2)]">Réponse en cours...</span> : '')}</div>
                    {m.role === 'assistant' && m.content && !loading && (
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => void navigator.clipboard.writeText(m.content)} className="inline-flex items-center gap-1 text-[12px] text-[var(--text-2)] hover:text-[var(--text-0)]"><Copy size={13} />Copier</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[var(--line)] py-4">
          <div className="mx-auto max-w-[760px]">
            <div className="rounded-[var(--radius-card)] border border-[var(--line-strong)] bg-[var(--bg-1)] p-3">
              <Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void onSend(); } }} placeholder={placeholder} className="min-h-[72px] border-0 bg-transparent px-1 py-1 focus-visible:ring-0" disabled={loading} />
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="text-[11px] text-[var(--text-2)]">{selectedModel ? <span>Modèle: <span className="font-[family-name:var(--font-geist-mono)]">{selectedModel}</span></span> : 'Aucun modèle sélectionné'}</div>
                <div className="flex items-center gap-2">
                  {!loading && messages.some((m) => m.role === 'user') && <Button variant="ghost" size="sm" onClick={() => void regenerate()}><RotateCcw size={14} />Régénérer</Button>}
                  {loading ? <Button variant="secondary" size="sm" onClick={onStop}><Square size={14} />Arrêter</Button> : <Button variant="primary" size="sm" onClick={() => void onSend()} disabled={!input.trim()}><Send size={14} />Envoyer</Button>}
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-[11px] text-[var(--text-2)]">Mode {mode}. Les réponses proviennent du fournisseur configuré. Vérifiez les informations importantes.</p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
