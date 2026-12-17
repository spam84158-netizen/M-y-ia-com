export interface KnowledgeChunk {
  id: string;
  documentId: string;
  index: number;
  text: string;
}

const ALLOWED_EXTENSIONS = ['txt', 'md', 'markdown', 'json', 'csv', 'html', 'htm'] as const;

export function isSupportedDocument(name: string): boolean {
  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(extension);
}

/** Décode un fichier texte réel sélectionné par l'utilisateur, sans service externe. */
export function extractText(name: string, mime: string, content: string): string {
  if (!isSupportedDocument(name)) {
    throw new Error(`Format non pris en charge : ${name}. Utilisez txt, md, json, csv ou html.`);
  }
  if (mime && !mime.startsWith('text/') && !mime.includes('json') && !mime.includes('html')) {
    throw new Error(`Type MIME non pris en charge : ${mime}.`);
  }
  const text = [...content].filter((character) => character.codePointAt(0) !== 0).join('').trim();
  if (!text) throw new Error('Le document est vide.');
  return text;
}

export function chunkText(
  documentId: string,
  text: string,
  options: { maxChars?: number; overlapChars?: number } = {},
): KnowledgeChunk[] {
  const maxChars = options.maxChars ?? 900;
  const overlapChars = options.overlapChars ?? 120;
  if (maxChars < 200) throw new Error('maxChars doit être au moins 200.');
  if (overlapChars < 0 || overlapChars >= maxChars / 2) throw new Error('overlapChars invalide.');

  const words = text.split(/\s+/).filter(Boolean);
  const chunks: KnowledgeChunk[] = [];
  let current = '';
  let index = 0;

  const flush = () => {
    const value = current.trim();
    if (value) chunks.push({ id: `${documentId}:${index}`, documentId, index, text: value });
    index += 1;
    current = '';
  };

  for (const word of words) {
    if (current.length + word.length + 1 > maxChars && current) {
      const tail = current.slice(-overlapChars).trim();
      flush();
      current = tail;
    }
    current += `${current ? ' ' : ''}${word}`;
  }
  flush();
  return chunks;
}

export function lexicalScore(query: string, text: string): number {
  const stopWords = new Set(['le', 'la', 'les', 'un', 'une', 'de', 'des', 'et', 'ou', 'est', 'pour', 'dans', 'sur', 'que', 'qui', 'quoi', 'comment', 'avec']);
  const tokens = (value: string) =>
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !stopWords.has(token));

  const queryTokens = tokens(query);
  const textTokens = tokens(text);
  if (queryTokens.length === 0 || textTokens.length === 0) return 0;

  const frequencies = new Map<string, number>();
  for (const token of textTokens) frequencies.set(token, (frequencies.get(token) ?? 0) + 1);

  const matches = queryTokens.reduce((sum, token) => sum + (frequencies.get(token) ?? 0), 0);
  const coverage = new Set(queryTokens).size === 0 ? 0 : new Set(queryTokens.filter((token) => frequencies.has(token))).size / new Set(queryTokens).size;
  return Math.round((matches * 2 + coverage * 10) * 100) / 100;
}
