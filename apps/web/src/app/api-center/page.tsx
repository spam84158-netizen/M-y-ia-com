'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, Check, KeyRound } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, StatusBadge } from '@aldetic/ui';
import type { IntegrationGroup, IntegrationStatus } from '@/lib/integrations';

const ENDPOINTS = [
  { method: 'POST', path: '/api/chat', description: 'Chat SSE via le gateway IA (validation Zod + modération).' },
  { method: 'GET', path: '/api/models', description: 'Modèles et statuts réels des fournisseurs.' },
  { method: 'GET', path: '/api/health', description: 'Santé du service et état des providers.' },
  { method: 'GET', path: '/api/research', description: 'Statut des fournisseurs de recherche web.' },
  { method: 'POST', path: '/api/research', description: 'Recherche sourcée + synthèse IA (SSE).' },
  { method: 'POST', path: '/api/agents/run', description: 'Exécution d’agent via le gateway IA (SSE).' },
  { method: 'POST', path: '/api/compare', description: 'Comparaison de deux modèles connectés (SSE avec slot A/B).' },
  { method: 'GET', path: '/api/account', description: 'Session utilisateur Supabase réelle.' },
  { method: 'PATCH', path: '/api/account', description: 'Mise à jour e-mail / mot de passe via Supabase Auth.' },
  { method: 'GET', path: '/api/auth/session', description: 'État de session (configuration incluse).' },
  { method: 'GET', path: '/api/billing/config', description: 'Plans, périodes et état des processeurs de paiement.' },
  { method: 'GET', path: '/api/integrations', description: 'Présence des variables d’environnement (sans valeurs).' },
  { method: 'GET', path: '/api/integrations/media', description: 'Capacités médias (booléens et motifs, jamais de secrets).' },
  { method: 'POST', path: '/api/media/image', description: 'Génération d’image via adaptateur serveur env-gaté (modération + Zod).' },
  { method: 'GET', path: '/api/knowledge', description: 'État réel de la base Knowledge (documents importés, segments).' },
  { method: 'POST', path: '/api/knowledge', description: 'Import d’un document texte réel, découpé en segments.' },
  { method: 'POST', path: '/api/knowledge/query', description: 'Recherche lexicale sourcée dans les documents importés.' },
  { method: 'POST', path: '/api/knowledge/delete', description: 'Suppression d’un document et de ses segments.' },
  { method: 'POST', path: '/api/workflow/run', description: 'Exécution séquentielle d’un workflow (SSE).' },
  { method: 'GET', path: '/api/analytics', description: 'Métriques réelles du processus serveur courant.' },
  { method: 'GET', path: '/api/admin', description: 'Contrôle public.is_admin() + liste réelle des utilisateurs via service role.' },
] as const;

export default function ApiCenterPage() {
  const [integrations, setIntegrations] = React.useState<IntegrationStatus[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/integrations', { cache: 'no-store' });
        if (!res.ok) throw new Error(`Statut indisponible (${res.status}).`);
        const body = (await res.json()) as { integrations?: IntegrationStatus[] };
        setIntegrations(body.integrations ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur réseau.');
      }
    })();
  }, []);

  const groups = React.useMemo(() => {
    const result = new Map<IntegrationGroup, IntegrationStatus[]>();
    for (const item of integrations) {
      const current = result.get(item.group) ?? [];
      current.push(item);
      result.set(item.group, current);
    }
    return [...result.entries()];
  }, [integrations]);

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] text-[var(--text-0)]">API Center</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">Configuration et surfaces API réelles de cette application. Les secrets ne sont jamais renvoyés au navigateur : seule leur présence est indiquée.</p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <KeyRound size={18} className="text-[var(--accent)]" />
              <div>
                <div className="text-[14px] font-medium text-[var(--text-0)]">Jetons développeur</div>
                <div className="mt-1 text-[13px] text-[var(--text-1)]">L’émission de clés API nécessite une table sécurisée et un hachage serveur.</div>
              </div>
            </div>
            <StatusBadge status="BLOQUÉ" />
          </div>
          <p className="mt-3 text-[13px] leading-6 text-[var(--text-2)]">Aucune clé n’est générée ni affichée tant que le stockage haché et les scopes ne sont pas implémentés. Voir docs/API.md.</p>
        </div>

        {error && <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--danger)]"><AlertCircle size={15} />{error}</div>}

        {integrations.length === 0 && !error && <div className="text-[13px] text-[var(--text-2)]">Chargement des intégrations…</div>}

        <div className="grid gap-4 md:grid-cols-2">
          {groups.map(([group, items]) => (
            <div key={group} className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
              <div className="mb-3 text-[13px] font-medium text-[var(--text-0)]">{group}</div>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="border-t border-[var(--line)] pt-3 first:border-0 first:pt-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] text-[var(--text-0)]">{item.name}</span>
                      <span className={item.configured ? 'flex items-center gap-1 text-[12px] text-[var(--success)]' : 'text-[12px] text-[var(--text-2)]'}>
                        {item.configured ? <><Check size={13} />configuré</> : 'non configuré'}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] leading-5 text-[var(--text-2)]">{item.purpose}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.envVars.map((env) => (
                        <code key={env.name} className={`rounded border border-[var(--line)] bg-[var(--bg-2)] px-2 py-1 text-[11px] ${env.configured ? 'text-[var(--success)]' : 'text-[var(--text-2)]'}`}>
                          {env.name}: {env.configured ? 'présent' : 'absent'}
                        </code>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
          <div className="mb-4 text-[14px] font-medium text-[var(--text-0)]">Endpoints disponibles</div>
          <div className="divide-y divide-[var(--line)]">
            {ENDPOINTS.map((endpoint) => (
              <div key={`${endpoint.method}-${endpoint.path}`} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                <code className="w-[64px] shrink-0 text-[11px] text-[var(--accent)]">{endpoint.method}</code>
                <code className="text-[12px] text-[var(--text-0)]">{endpoint.path}</code>
                <span className="text-[12px] leading-5 text-[var(--text-2)]">{endpoint.description}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/settings/status"><Button variant="secondary" size="sm">Statut des modules</Button></Link>
          <Link href="/dev/components"><Button variant="ghost" size="sm">Design system</Button></Link>
        </div>
      </div>
    </AppShell>
  );
}
