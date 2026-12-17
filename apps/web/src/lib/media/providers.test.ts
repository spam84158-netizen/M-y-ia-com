import { describe, expect, it } from 'vitest';
import { getMediaCapabilities, mediaCapabilityStatus } from './providers';

describe('media capability catalogue', () => {
  it('reports local capabilities without credentials', () => {
    const status = mediaCapabilityStatus('audio-tts', {});
    expect(status.available).toBe(true);
    expect(status.envVars).toEqual([]);
  });

  it('blocks server-backed capabilities without keys', () => {
    const status = mediaCapabilityStatus('image-generation', {});
    expect(status.available).toBe(false);
    expect(status.reason).toContain('BLOQUÉ');
  });

  it('never exposes environment values', () => {
    const rows = getMediaCapabilities({ OPENAI_API_KEY: 'NOT_A_REAL_SECRET_FOR_TESTS', HF_API_TOKEN: 'NOT_A_REAL_SECRET_FOR_TESTS' });
    expect(JSON.stringify(rows)).not.toContain('NOT_A_REAL_SECRET_FOR_TESTS');
    expect(rows.every((row) => row.envVars.every((env) => typeof env.configured === 'boolean'))).toBe(true);
  });
});
