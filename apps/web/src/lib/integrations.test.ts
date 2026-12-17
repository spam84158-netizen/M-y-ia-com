import { describe, expect, it } from 'vitest';
import { getIntegrationStatus, isIntegrationConfigured } from './integrations';

describe('integration status', () => {
  it('reports presence only and never returns secret values', () => {
    const rows = getIntegrationStatus({ OPENAI_API_KEY: 'NOT_A_REAL_SECRET_TEST_VALUE' });
    const ai = rows.find((row) => row.id === 'ai');
    expect(ai?.configured).toBe(true);
    expect(JSON.stringify(rows)).not.toContain('NOT_A_REAL_SECRET_TEST_VALUE');
  });

  it('marks an integration unconfigured when every env var is empty', () => {
    const rows = getIntegrationStatus({ STRIPE_SECRET_KEY: '', STRIPE_WEBHOOK_SECRET: '' });
    expect(isIntegrationConfigured('stripe', { STRIPE_SECRET_KEY: '', STRIPE_WEBHOOK_SECRET: '' })).toBe(false);
    expect(rows.find((row) => row.id === 'stripe')?.envVars).toEqual([
      { name: 'STRIPE_SECRET_KEY', configured: false },
      { name: 'STRIPE_WEBHOOK_SECRET', configured: false },
    ]);
  });
});
