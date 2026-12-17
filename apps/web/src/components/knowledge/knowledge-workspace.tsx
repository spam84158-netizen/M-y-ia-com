'use client';

import * as React from 'react';
import { AlertCircle, BookOpen, FileText, LoaderCircle, Search, Trash2, Upload } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Input } from '@aldetic/ui';
import type { KnowledgeAnswer, KnowledgeDocument, KnowledgeSnapshot } from '@/lib/knowledge/store';

export function KnowledgeWorkspace({ initial }: { initial: KnowledgeSnapshot }) {
  const [snapshot, setSnapshot] = React.useState(initial);
  const [file, setFile] = React.useState<File | null>(null);
  const [query, setQuery] = React.useState('');
  const [answer, setAnswer] = React.useState<KnowledgeAnswer | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function upload() {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    try {
      const content = await file.text();
      const response = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: file.name, mimeType: file.type || 'text/plain', content }),
      });
      const data = (await response.json()) as { error?: string; snapshot?: KnowledgeSnapshot };
      if (!response.ok || !data.snapshot) throw new Error(data.error ?? `Erreur ${response.status}`);
      setSnapshot(data.snapshot);
      setFile(null);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Erreur inconnue.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(document: KnowledgeDocument) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/knowledge/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: document.id }),
      });
      const data = (await response.json()) as { error?: string; snapshot?: KnowledgeSnapshot };
      if (!response.ok || !data.snapshot) throw new Error(data.error ?? `Erreur ${response.status}`);
      setSnapshot(data.snapshot);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Erreur inconnue.');
    } finally {
      setBusy(false);
    }
  }

  async function ask() {
    if (!query.trim() || busy) return;
    setBusy(true);
    setError(null);
    setAnswer(null);
    try {
      const response = await fetch('/api/knowledge/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim() }),
      });
      const data = (await response.json()) as KnowledgeAnswer & { error?: string };
      if (!response.ok) throw new Error(data.error ?? `Erreur ${response.status}`);
      setAnswer(data);
    } catch (queryError) {
      setError(queryError instanceof Error ? queryError.message : 'Erreur inconnue.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Knowledge & RAG</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Base de connaissances</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Import de documents texte réels et recherche lexicale sourcée. Mémoire volatile du processus serveur : aucun document n’est persisté ni envoyé à un tiers.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Documents importés</h2>
            <p className="mt-2 text-[12px] text-[var(--text-2)]">
              {snapshot.documents.length} document(s) · {snapshot.chunkCount} segment(s) · {snapshot.scope}
            </p>
            <label className="mt-4 block cursor-pointer rounded-[var(--radius-control)] border border-[var(--line-strong)] bg-[var(--bg-2)] px-3 py-2 text-center text-[12px] text-[var(--text-1)]">
              Choisir un fichier txt / md / json / csv / html
              <input
                type="file"
                accept=".txt,.md,.markdown,.json,.csv,.html,.htm,text/*"
                className="hidden"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </label>
            {file && <p className="mt-2 break-all text-[12px] text-[var(--text-1)]">{file.name}</p>}
            <Button className="mt-3" onClick={() => void upload()} disabled={!file || busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />} Importer
            </Button>
            <div className="mt-4 space-y-2">
              {snapshot.documents.length === 0 && (
                <p className="text-[12px] leading-6 text-[var(--text-2)]">Aucun document importé. La recherche restera vide tant qu’aucun fichier n’est fourni.</p>
              )}
              {snapshot.documents.map((document) => (
                <div key={document.id} className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2">
                  <span className="flex min-w-0 items-center gap-2 text-[12px] text-[var(--text-1)]">
                    <FileText className="size-4 shrink-0" /> <span className="truncate">{document.name}</span>
                    <span className="shrink-0 text-[var(--text-2)]">({document.chunks})</span>
                  </span>
                  <button type="button" onClick={() => void remove(document)} className="shrink-0 text-[var(--text-2)] hover:text-[var(--danger)]" aria-label={`Supprimer ${document.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Recherche sourcée</h2>
            <Input
              className="mt-4"
              placeholder="Question sur les documents importés..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Button className="mt-3" onClick={() => void ask()} disabled={!query.trim() || busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Search className="size-4" />} Rechercher
            </Button>
            {error && <p className="mt-4 flex gap-2 text-[12px] leading-6 text-[var(--danger)]"><AlertCircle className="mt-1 size-4 shrink-0" /> {error}</p>}
            {answer && (
              <div className="mt-4 space-y-3">
                <p className="text-[13px] leading-7 text-[var(--text-1)]">{answer.answer}</p>
                <p className="text-[11px] text-[var(--text-2)]">{answer.reason}</p>
                {answer.sources.map((source) => (
                  <div key={source.chunkId} className="rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] p-3">
                    <p className="flex items-center gap-2 text-[12px] text-[var(--text-0)]"><BookOpen className="size-4" /> {source.documentName} · segment {source.index + 1} · score {source.score}</p>
                    <p className="mt-2 text-[12px] leading-6 text-[var(--text-2)]">{source.excerpt}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
