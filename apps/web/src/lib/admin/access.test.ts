import { describe, expect, it } from 'vitest';
import { evaluateAdminAccess } from './access';

const configured = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'NOT_A_REAL_SECRET_FOR_TESTS',
};

describe('admin access guard', () => {
  it('denies access when Supabase is not configured', () => {
    expect(evaluateAdminAccess({ env: {}, isAdmin: true }).allowed).toBe(false);
  });

  it('never trusts a client-provided admin flag', () => {
    expect(evaluateAdminAccess({ env: configured, isAdmin: false }).allowed).toBe(false);
    expect(evaluateAdminAccess({ env: configured, isAdmin: null }).allowed).toBe(false);
    expect(evaluateAdminAccess({ env: configured, isAdmin: undefined }).allowed).toBe(false);
  });

  it('allows only a server-verified is_admin result', () => {
    expect(evaluateAdminAccess({ env: configured, isAdmin: true })).toEqual({
      allowed: true,
      reason: 'Accès confirmé par public.is_admin() côté serveur.',
    });
  });
});
