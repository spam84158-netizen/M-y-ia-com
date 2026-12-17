export type DocumentFormat = 'txt' | 'md' | 'json' | 'html';

export interface GeneratedDocument {
  filename: string;
  mimeType: string;
  content: string;
}

export interface DocumentInput {
  title: string;
  format: DocumentFormat;
  content: string;
}

/** Génère un fichier réel à partir du contenu saisi ; aucune donnée n'est inventée. */
export function buildDocument(input: DocumentInput): GeneratedDocument {
  const title = input.title.trim();
  if (!title) throw new Error('Le titre est obligatoire.');
  const content = input.content.trim();
  if (!content) throw new Error('Le contenu est obligatoire.');
  const slug = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'document';

  if (input.format === 'json') {
    const payload = JSON.stringify({ title, content: content.split(/\n{2,}/) }, null, 2);
    return { filename: `${slug}.json`, mimeType: 'application/json', content: payload };
  }
  if (input.format === 'html') {
    const escaped = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const body = content
      .split(/\n{2,}/)
      .map((paragraph) => `<p>${paragraph.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`)
      .join('\n');
    return {
      filename: `${slug}.html`,
      mimeType: 'text/html',
      content: `<!doctype html>\n<html lang="fr">\n<head><meta charset="utf-8"><title>${escaped}</title></head>\n<body>\n<h1>${escaped}</h1>\n${body}\n</body>\n</html>\n`,
    };
  }
  if (input.format === 'md') {
    return { filename: `${slug}.md`, mimeType: 'text/markdown', content: `# ${title}\n\n${content}\n` };
  }
  return { filename: `${slug}.txt`, mimeType: 'text/plain', content: `${title}\n\n${content}\n` };
}
