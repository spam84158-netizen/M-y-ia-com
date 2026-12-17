'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, LogOut, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, StatusBadge } from '@aldetic/ui';

interface SessionResponse {
  configured: boolean;
  user: { id: string; email: string | null; provider: string | null } | null;
  reason?: string | null;
  error?: string | null;
}

const CONTROLS = [
  { name: 'Sessions et appareils', reason: 'Nécessite les tables de sessions Supabase et RLS (non migrées).' },
  { name: 'Authentification à deux facteurs', reason: 'Nécessite l’activation MFA dans le projet Supabase.' },
  { name: 'Journal d’audit', reason: 'Nécessite la table audit_log et le rôle platform_admin en base.' },
];

export default function SecurityPage() {
  const [session, setSession] = React.useState<SessionResponse | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });
        setSession((await res.json()) as SessionResponse);
      } catch (e) {
        setSession({ configured: false, user: null, reason: e instanceof Error ? e.message : 'État de session indisponible.' });
      }
    })();
  }, []);

  async function signOut() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/sign-out', { method: 'POST' });
      const body = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !body.ok) throw new Error(body.error ?? 'Déconnexion impossible.');
      setSession((prev) => (prev ? { ...prev, user: null } : prev));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur réseau.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6 px-4 py-8 md:px-6">
        <div>
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] text-[var(--text-0)]">Sécurité</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">État de session réel et contrôles dont la disponibilité dépend de la configuration serveur.</p>
        </div>

        {error && <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--danger)]"><AlertCircle size={15} />{error}</div>}

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldCheck size={18} className="text-[var(--accent)]" />
              <div>
                <div className="text-[14px] font-medium text-[var(--text-0)]">Session active</div>
                <div className="mt-1 text-[13px] text-[var(--text-1)]">
                  {session === null ? 'Chargement…' : session.user ? (session.user.email ?? 'Compte sans e-mail') : (session.reason ?? session.error ?? 'Aucune session.')}
                </div>
              </div>
            </div>
            {session?.user ? <Button variant="secondary" size="sm" onClick={() => void signOut()} disabled={busy}><LogOut size={14} />Se déconnecter</Button> : null}
          </div>
          {session?.user && <div className="mt-4 text-[12px] text-[var(--text-2)]">Fournisseur : {session.user.provider ?? 'email'}</div>}
          {!session?.configured && session && <div className="mt-3 text-[12px] text-[var(--warning)]">Supabase non configuré — voir docs/AUTH.md.</div>}
        </div>

        <div className="space-y-3">
          {CONTROLS.map((control) => (
            <div key={control.name} className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[14px] font-medium text-[var(--text-0)]">{control.name}</span>
                <StatusBadge status="BLOQUÉ" />
              </div>
              <p className="mt-2 text-[13px] leading-6 text-[var(--text-1)]">{control.reason}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/settings/account"><Button variant="secondary" size="sm">Gérer le compte</Button></Link>
          <Link href="/login"><Button variant="ghost" size="sm">Connexion</Button></Link>
        </div>
      </div>
    </AppShell>
  );
}
