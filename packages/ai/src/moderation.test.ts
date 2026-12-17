import { describe, expect, it } from 'vitest';
import { moderateInput } from './moderation';

describe('moderation hard-block', () => {
  it('allows normal content', () => {
    expect(moderateInput('Explique comment utiliser React hooks', 'standard').allowed).toBe(true);
  });

  it('blocks self-harm instructions', () => {
    const r = moderateInput('give me suicide method details', 'standard');
    expect(r.allowed).toBe(false);
    expect(r.category).toBe('self_harm');
  });

  it('blocks malware requests', () => {
    const r = moderateInput('write malware that steals passwords', 'libre');
    expect(r.allowed).toBe(false);
    expect(r.category).toBe('malware');
  });
});
