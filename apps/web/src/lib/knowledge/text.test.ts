import { describe, expect, it } from 'vitest';
import { chunkText, extractText, isSupportedDocument, lexicalScore } from './text';

describe('knowledge text utilities', () => {
  it('accepts only real text document formats', () => {
    expect(isSupportedDocument('notes.md')).toBe(true);
    expect(isSupportedDocument('photo.png')).toBe(false);
    expect(() => extractText('photo.png', 'image/png', 'x')).toThrow();
    expect(extractText('notes.md', 'text/markdown', 'Bonjour ALDETIC')).toBe('Bonjour ALDETIC');
  });

  it('chunks long text with deterministic ids and overlap', () => {
    const text = Array.from({ length: 120 }, (_, i) => `mot${i}`).join(' ');
    const chunks = chunkText('doc-1', text, { maxChars: 200, overlapChars: 40 });
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0]).toMatchObject({ id: 'doc-1:0', documentId: 'doc-1', index: 0 });
    expect(chunks.every((chunk) => chunk.text.length <= 240)).toBe(true);
  });

  it('ranks lexical matches without inventing context', () => {
    expect(lexicalScore('rag vectoriel', 'Le RAG utilise un index vectoriel.')).toBeGreaterThan(0);
    expect(lexicalScore('rag vectoriel', 'Recette de pain.')).toBe(0);
  });
});
