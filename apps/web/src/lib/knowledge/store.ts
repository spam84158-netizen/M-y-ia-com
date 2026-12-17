import { z } from 'zod';
import type { IntegrationEnv } from '@/lib/integrations';
import { chunkText, extractText, lexicalScore, type KnowledgeChunk } from './text';

export const documentSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(200),
  mimeType: z.string().max(120),
  content: z.string().min(1).max(500_000),
  importedAt: z.string().datetime(),
  chunks: z.number().int().min(1).max(10_000),
});
export type KnowledgeDocument = z.infer<typeof documentSchema>;

export interface KnowledgeSourceRef {
  documentId: string;
  documentName: string;
  chunkId: string;
  index: number;
  excerpt: string;
  score: number;
}

export interface KnowledgeAnswer {
  answer: string;
  sources: KnowledgeSourceRef[];
  mode: 'lexical' | 'vector';
  available: boolean;
  reason: string;
}

export interface KnowledgeSnapshot {
  documents: KnowledgeDocument[];
  chunkCount: number;
  scope: string;
}

/** Stockage réel mais volatile, limité au processus serveur courant. */
export class KnowledgeStore {
  private readonly documents = new Map<string, KnowledgeDocument>();
  private readonly chunks = new Map<string, KnowledgeChunk>();

  constructor(private readonly limit = 50) {}

  import(input: { name: string; mimeType: string; content: string }): KnowledgeDocument {
    const text = extractText(input.name, input.mimeType, input.content);
    const id = crypto.randomUUID();
    const chunks = chunkText(id, text);
    if (chunks.length === 0) throw new Error('Aucun segment exploitable dans le document.');

    if (this.documents.size >= this.limit) {
      const oldestId = this.documents.keys().next().value;
      if (oldestId) this.remove(oldestId);
    }

    const document: KnowledgeDocument = {
      id,
      name: input.name.slice(0, 200),
      mimeType: input.mimeType.slice(0, 120),
      content: text,
      importedAt: new Date().toISOString(),
      chunks: chunks.length,
    };
    documentSchema.parse(document);
    this.documents.set(id, document);
    for (const chunk of chunks) this.chunks.set(chunk.id, chunk);
    return document;
  }

  remove(id: string): boolean {
    const document = this.documents.get(id);
    if (!document) return false;
    this.documents.delete(id);
    for (const [chunkId, chunk] of this.chunks) {
      if (chunk.documentId === id) this.chunks.delete(chunkId);
    }
    return true;
  }

  snapshot(): KnowledgeSnapshot {
    const documents = [...this.documents.values()].sort((a, b) => b.importedAt.localeCompare(a.importedAt));
    return {
      documents,
      chunkCount: this.chunks.size,
      scope: 'mémoire du processus serveur courant (non persistante)',
    };
  }

  query(query: string, env: IntegrationEnv = {}): KnowledgeAnswer {
    const cleaned = query.trim().slice(0, 2000);
    if (!cleaned) throw new Error('La question est obligatoire.');

    const ranked = [...this.chunks.values()]
      .map((chunk) => ({ chunk, score: lexicalScore(cleaned, chunk.text) }))
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const sources: KnowledgeSourceRef[] = ranked.map(({ chunk, score }) => ({
      documentId: chunk.documentId,
      documentName: this.documents.get(chunk.documentId)?.name ?? chunk.documentId,
      chunkId: chunk.id,
      index: chunk.index,
      excerpt: chunk.text.slice(0, 320),
      score,
    }));

    const vectorReady = Boolean(env.OPENAI_API_KEY?.trim());
    return {
      answer:
        sources.length === 0
          ? 'Aucun passage pertinent n’a été trouvé dans les documents importés. Aucune réponse n’est inventée.'
          : sources.map((source) => source.excerpt).join('\n\n'),
      sources,
      mode: vectorReady ? 'vector' : 'lexical',
      available: true,
      reason: vectorReady
        ? 'Réponse lexicale réelle ; les embeddings vectoriels nécessitent une intégration persistante (BLOQUÉE).'
        : 'Réponse lexicale réelle sur les documents importés, sans appel IA externe.',
    };
  }
}

export const knowledgeStore = new KnowledgeStore();
