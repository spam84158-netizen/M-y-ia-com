import { describe, expect, it } from 'vitest';
import { buildDocument } from './document';

describe('document generator', () => {
  it('builds real text output from user content', () => {
    const doc = buildDocument({ title: 'Note réelle', format: 'md', content: 'Premier paragraphe.' });
    expect(doc.filename).toBe('note-reelle.md');
    expect(doc.content).toContain('# Note réelle');
    expect(doc.content).toContain('Premier paragraphe.');
  });

  it('escapes HTML and emits valid JSON', () => {
    const html = buildDocument({ title: '<x>', format: 'html', content: '<script>' });
    expect(html.content).toContain('&lt;x&gt;');
    expect(html.content).not.toContain('<script>');
    const json = buildDocument({ title: 'Données', format: 'json', content: 'A\n\nB' });
    expect(JSON.parse(json.content)).toEqual({ title: 'Données', content: ['A', 'B'] });
  });

  it('rejects empty input', () => {
    expect(() => buildDocument({ title: '', format: 'txt', content: 'x' })).toThrow();
    expect(() => buildDocument({ title: 'x', format: 'txt', content: '' })).toThrow();
  });
});
