import { describe, expect, it } from 'vitest';
import { KnowledgeStore } from './store';

describe('knowledge store', () => {
  it('imports real text and chunks it', () => {
    const store = new KnowledgeStore();
    const document = store.import({ name: 'notes.md', mimeType: 'text/markdown', content: 'Le RAG utilise un index lexical.' });
    expect(document.chunks).toBeGreaterThan(0);
    expect(store.snapshot().documents).toHaveLength(1);
  });

  it('answers only from imported content', () => {
    const store = new KnowledgeStore();
    store.import({ name: 'rag.md', mimeType: 'text/markdown', content: 'Le RAG utilise un index lexical pour retrouver des passages.' });
    const answer = store.query('index lexical');
    expect(answer.answer).toContain('index lexical');
    expect(answer.sources.length).toBeGreaterThan(0);
    expect(answer.mode).toBe('lexical');
  });

  it('never invents an answer when no source matches', () => {
    const store = new KnowledgeStore();
    store.import({ name: 'rag.md', mimeType: 'text/markdown', content: 'Le RAG utilise un index lexical.' });
    const answer = store.query('recette de gâteau au chocolat');
    expect(answer.sources).toEqual([]);
    expect(answer.answer).toContain('Aucune réponse n’est inventée');
  });

  it('removes documents and their chunks', () => {
    const store = new KnowledgeStore();
    const document = store.import({ name: 'a.md', mimeType: 'text/markdown', content: 'Contenu réel du document.' });
    expect(store.remove(document.id)).toBe(true);
    expect(store.snapshot().chunkCount).toBe(0);
  });
});
