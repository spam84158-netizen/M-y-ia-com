'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Input } from '@aldetic/ui';

type AuthConfig = { supabase: string; providers: Array<{ id: string; name: string }>; reason?: string | null };

export default function LoginPage() {
  const [config, setConfig] = React.useState<AuthConfig | null>(null);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    fetch('/api/auth/config', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => setConfig({ supabase: 'unconfigured', providers: [], reason: 'Impossible de charger la configuration.' }));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch('/api/auth/sign-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) setError(data.error ?? 'Échec de connexion.');
    else window.location.href = '/';
    setLoading(false);
  }

  async function oauth(provider: string) {
    const origin = window.location.origin;
    const res = await fetch(`/api/auth/oauth/${provider}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ origin }),
    });
    const data = (await res.json()) as { url?: string; error?: string };
    if (data.url) window.location.href = data.url;
    else setError(data.error ?? 'OAuth indisponible.');
  }

  const unconfigured = config?.supabase !== 'connected';

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[460px] flex-col gap-8 px-4 py-12">
        <div>
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[36px] text-[var(--text-0)]">Connexion</h1>
          <p className="mt-2 text-[14px] leading-7 text-[var(--text-1)]">Authentification réelle via Supabase Auth. Aucun compte factice.</p>
        </div>

        {unconfigured && config && (
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4 text-[13px] leading-6 text-[var(--text-1)]">
            <p className="font-medium text-[var(--text-0)]">Supabase non configuré (BLOQUÉ)</p>
            <p className="mt-1">{config.reason}</p>
          </div>
        )}

        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-[13px] text-[var(--text-1)]">
            E-mail
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="flex flex-col gap-2 text-[13px] text-[var(--text-1)]">
            Mot de passe
            <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </label>
          {error && <p className="text-[13px] text-[var(--danger)]">{error}</p>}
          <Button type="submit" variant="primary" disabled={loading || unconfigured}>{loading ? 'Connexion...' : 'Se connecter'}</Button>
        </form>

        {config?.providers && config.providers.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="text-center text-[12px] text-[var(--text-2)]">ou continuer avec</div>
            {config.providers.filter((p) => p.id !== 'password').map((p) => (
              <Button key={p.id} variant="secondary" onClick={() => void oauth(p.id)} disabled={unconfigured}>{p.name}</Button>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
