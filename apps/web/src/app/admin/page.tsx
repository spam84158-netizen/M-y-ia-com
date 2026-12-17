'use client';

import * as React from 'react';
import { AlertCircle, LoaderCircle, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, StatusBadge } from '@aldetic/ui';

interface AdminUser {
  id: string;
  email: string | null;
  createdAt: string | null;
  lastSignInAt: string | null;
}

interface AdminResponse {
  configured: boolean;
  allowed: boolean;
  reason: string;
  error?: string;
  session?: { id: string; email: string | null };
  users?: AdminUser[];
  usersReason?: string | null;
  models?: Array<{ id: string; provider: string; label: string; status: 'connected' | 'unconfigured' | 'down' }>;
  blocked?: Array<{ name: string; reason: string }>;
}

export default function AdminPage() {
  const [data, setData] = React.useState<AdminResponse | null>(null);
  const [page, setPage] = React.useState(1);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      setError(null);
      try {
        const response = await fetch(`/api/admin?page=${page}`, { cache: 'no-store' });
        const payload = (await response.json()) as AdminResponse;
        if (!response.ok) throw new Error(payload.error ?? `Erreur ${response.status}`);
        setData(payload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Erreur inconnue.');
      }
    })();
  }, [page]);

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Admin</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            L’accès est décidé uniquement par <code className="rounded bg-[var(--bg-2)] px-1.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[12px]">public.is_admin()</code> côté serveur. Aucun champ profil ni contrôle client n’est accepté.
          </p>
        </div>

        {!data && !error && (
          <p className="flex items-center gap-2 text-[13px] text-[var(--text-2)]">
            <LoaderCircle className="size-4 animate-spin" /> Vérification de la session...
          </p>
        )}
        {error && (
          <p className="flex gap-2 text-[13px] leading-6 text-[var(--danger)]">
            <AlertCircle className="mt-1 size-4 shrink-0" /> {error}
          </p>
        )}

        {data && (
          <>
            <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-[16px] font-medium text-[var(--text-0)]">
                  <ShieldCheck className="size-4" /> Contrôle d’accès
                </h2>
                <StatusBadge status={data.allowed ? 'OPÉRATIONNEL' : 'BLOQUÉ'} />
              </div>
              <p className="mt-3 text-[13px] leading-6 text-[var(--text-1)]">{data.reason}</p>
              {data.session && (
                <p className="mt-2 text-[12px] text-[var(--text-2)]">
                  Session vérifiée : {data.session.email ?? 'e-mail absent'} · {data.session.id}
                </p>
              )}
            </section>

            {data.allowed && (
              <>
                <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[16px] font-medium text-[var(--text-0)]">Utilisateurs réels</h2>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1}>Précédent</Button>
                      <span className="text-[12px] text-[var(--text-2)]">Page {page}</span>
                      <Button variant="secondary" onClick={() => setPage((value) => value + 1)}>Suivant</Button>
                    </div>
                  </div>
                  {data.usersReason && <p className="mt-3 text-[12px] leading-6 text-[var(--warning)]">BLOQUÉ : {data.usersReason}</p>}
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left text-[12px]">
                      <thead>
                        <tr className="border-b border-[var(--line)] text-[var(--text-2)]">
                          <th className="py-2 pr-4 font-medium">E-mail</th>
                          <th className="py-2 pr-4 font-medium">ID</th>
                          <th className="py-2 pr-4 font-medium">Créé le</th>
                          <th className="py-2 font-medium">Dernière connexion</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data.users?.length ?? 0) === 0 && (
                          <tr><td colSpan={4} className="py-4 text-[var(--text-2)]">Aucun utilisateur renvoyé par Supabase.</td></tr>
                        )}
                        {data.users?.map((user) => (
                          <tr key={user.id} className="border-b border-[var(--line)] last:border-0">
                            <td className="py-2 pr-4 text-[var(--text-0)]">{user.email ?? '—'}</td>
                            <td className="py-2 pr-4 font-[family-name:var(--font-geist-mono)] text-[var(--text-2)]">{user.id}</td>
                            <td className="py-2 pr-4 text-[var(--text-1)]">{user.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : '—'}</td>
                            <td className="py-2 text-[var(--text-1)]">{user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleDateString('fr-FR') : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
                  <h2 className="text-[16px] font-medium text-[var(--text-0)]">Modèles déclarés</h2>
                  <div className="mt-4 grid gap-2 md:grid-cols-2">
                    {data.models?.map((model) => (
                      <div key={model.id} className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 text-[12px]">
                        <span className="min-w-0 truncate text-[var(--text-1)]">{model.label}</span>
                        <span className="shrink-0 text-[var(--text-2)]">{model.provider} · {model.status}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
                  <h2 className="text-[16px] font-medium text-[var(--text-0)]">Périmètres non fournis</h2>
                  <div className="mt-4 space-y-2">
                    {data.blocked?.map((item) => (
                      <p key={item.name} className="text-[12px] leading-6 text-[var(--text-2)]">
                        <span className="text-[var(--warning)]">{item.name} : BLOQUÉ</span> — {item.reason}
                      </p>
                    ))}
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
