'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, Check, LogOut } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Input, StatusBadge } from '@aldetic/ui';

interface AccountUser {
  id: string;
  email: string | null;
  provider: string | null;
  createdAt: string;
  lastSignInAt: string | null;
}

interface AccountResponse {
  configured: boolean;
  user: AccountUser | null;
  reason?: string | null;
  error?: string | null;
}

export default function AccountPage() {
  const [data, setData] = React.useState<AccountResponse | null>(null);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/account', { cache: 'no-store' });
        const body = (await res.json()) as AccountResponse;
        setData(body);
        setEmail(body.user?.email ?? '');
      } catch (e) {
        setData({ configured: false, user: null, reason: e instanceof Error ? e.message : 'Impossible de charger le compte.' });
      }
    })();
  }, []);

  async function update(patch: { email?: string; password?: string }) {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const body = (await res.json()) as { ok?: boolean; error?: string; user?: AccountUser };
      if (!res.ok || !body.ok) throw new Error(body.error ?? 'Mise à jour impossible.');
      setData((prev) => (prev ? { ...prev, user: body.user ?? prev.user } : prev));
      setPassword('');
      setMessage('Compte mis à jour.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur réseau.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/sign-out', { method: 'POST' });
      const body = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !body.ok) throw new Error(body.error ?? 'Déconnexion impossible.');
      setData((prev) => (prev ? { ...prev, user: null } : prev));
      setMessage('Session fermée.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur réseau.');
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-[920px] px-4 py-10 text-[13px] text-[var(--text-2)] md:px-6">Chargement du compte…</div>
      </AppShell>
    );
  }

  if (!data.configured || !data.user) {
    return (
      <AppShell>
        <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6 px-4 py-8 md:px-6">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
            <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] text-[var(--text-0)]">Compte</h1>
          </div>
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <div className="flex items-center gap-3">
              <StatusBadge status="BLOQUÉ" />
              <span className="text-[14px] font-medium text-[var(--text-0)]">Aucune session utilisateur disponible</span>
            </div>
            <p className="mt-3 text-[13px] leading-6 text-[var(--text-1)]">
              {data.reason ?? data.error ?? 'Connectez-vous pour gérer votre compte. Aucune donnée de compte n’est inventée.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/login"><Button variant="primary" size="sm">Se connecter</Button></Link>
              <Link href="/reset-password"><Button variant="ghost" size="sm">Mot de passe oublié</Button></Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const { user } = data;

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6 px-4 py-8 md:px-6">
        <div>
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] text-[var(--text-0)]">Compte</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">Informations réelles fournies par Supabase Auth. Les changements sont appliqués côté serveur.</p>
        </div>

        {message && <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--success)]"><Check size={15} />{message}</div>}
        {error && <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] px-4 py-3 text-[13px] text-[var(--danger)]"><AlertCircle size={15} />{error}</div>}

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
          <div className="text-[14px] font-medium text-[var(--text-0)]">Identité</div>
          <dl className="mt-4 grid gap-3 text-[13px] md:grid-cols-2">
            <div><dt className="text-[var(--text-2)]">E-mail</dt><dd className="mt-1 text-[var(--text-0)]">{user.email ?? 'Non renseigné'}</dd></div>
            <div><dt className="text-[var(--text-2)]">Fournisseur</dt><dd className="mt-1 text-[var(--text-0)]">{user.provider ?? 'email'}</dd></div>
            <div><dt className="text-[var(--text-2)]">Créé le</dt><dd className="mt-1 text-[var(--text-0)]">{new Date(user.createdAt).toLocaleString('fr-FR')}</dd></div>
            <div><dt className="text-[var(--text-2)]">Dernière connexion</dt><dd className="mt-1 text-[var(--text-0)]">{user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleString('fr-FR') : 'Inconnue'}</dd></div>
          </dl>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <form
            className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5"
            onSubmit={(e) => { e.preventDefault(); void update({ email }); }}
          >
            <div className="text-[14px] font-medium text-[var(--text-0)]">Changer d’adresse e-mail</div>
            <label htmlFor="account-email" className="mt-4 block text-[12px] text-[var(--text-2)]">Nouvelle adresse</label>
            <Input id="account-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" disabled={busy} />
            <div className="mt-4 flex justify-end"><Button variant="secondary" size="sm" type="submit" disabled={busy || !email.trim()}>Enregistrer</Button></div>
          </form>

          <form
            className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5"
            onSubmit={(e) => { e.preventDefault(); void update({ password }); }}
          >
            <div className="text-[14px] font-medium text-[var(--text-0)]">Changer le mot de passe</div>
            <label htmlFor="account-password" className="mt-4 block text-[12px] text-[var(--text-2)]">Nouveau mot de passe (8 caractères minimum)</label>
            <Input id="account-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1" disabled={busy} autoComplete="new-password" />
            <div className="mt-4 flex items-center justify-end gap-3">
              <Link href="/reset-password" className="text-[12px] text-[var(--text-2)] hover:text-[var(--text-0)]">Lien par e-mail</Link>
              <Button variant="secondary" size="sm" type="submit" disabled={busy || password.length < 8}>Enregistrer</Button>
            </div>
          </form>
        </div>

        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => void signOut()} disabled={busy}><LogOut size={14} />Se déconnecter</Button>
        </div>
      </div>
    </AppShell>
  );
}
