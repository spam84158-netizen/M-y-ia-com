import type { IntegrationEnv } from '@/lib/integrations';

export interface AdminAccessInput {
  env: IntegrationEnv;
  /** Résultat de public.is_admin() côté Supabase. Jamais fourni par le navigateur. */
  isAdmin: boolean | null | undefined;
}

export interface AdminAccessResult {
  allowed: boolean;
  reason: string;
}

/**
 * L'accès admin est décidé uniquement par public.is_admin() en base.
 * Un champ profil ou une valeur client n'est jamais accepté.
 */
export function evaluateAdminAccess({ env, isAdmin }: AdminAccessInput): AdminAccessResult {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const service = env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !anon || !service) {
    return { allowed: false, reason: 'Supabase non configuré (URL, anon key et service role requis).' };
  }
  if (isAdmin !== true) {
    return { allowed: false, reason: 'public.is_admin() n’a pas autorisé cet utilisateur.' };
  }
  return { allowed: true, reason: 'Accès confirmé par public.is_admin() côté serveur.' };
}
