'use client';

import * as React from 'react';
import { AlertCircle, BarChart3, LoaderCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { UsageEvent, UsageSummary } from '@/lib/analytics/store';

interface AnalyticsResponse extends UsageSummary {
  events: UsageEvent[];
}

export default function AnalyticsPage() {
  const [data, setData] = React.useState<AnalyticsResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      try {
        const response = await fetch('/api/analytics', { cache: 'no-store' });
        const payload = (await response.json()) as AnalyticsResponse & { error?: string };
        if (!response.ok) throw new Error(payload.error ?? `Erreur ${response.status}`);
        setData(payload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Erreur inconnue.');
      }
    })();
  }, []);

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Analytics</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Statistiques calculées uniquement à partir des événements réellement enregistrés depuis le démarrage du processus serveur. Aucune donnée persistante ni coût estimé n’est affiché.
          </p>
        </div>

        {!data && !error && (
          <p className="flex items-center gap-2 text-[13px] text-[var(--text-2)]">
            <LoaderCircle className="size-4 animate-spin" /> Chargement des métriques...
          </p>
        )}
        {error && (
          <p className="flex gap-2 text-[13px] leading-6 text-[var(--danger)]">
            <AlertCircle className="mt-1 size-4 shrink-0" /> {error}
          </p>
        )}

        {data && (
          <>
            <p className="text-[12px] text-[var(--text-2)]">Périmètre : {data.scope}.</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Événements', value: String(data.total) },
                { label: 'Erreurs', value: String(data.errors) },
                { label: 'Taux d’erreur', value: `${data.errorRate} %` },
                { label: 'Latence moyenne', value: data.averageDurationMs === null ? '—' : `${data.averageDurationMs} ms` },
              ].map((card) => (
                <div key={card.label} className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
                  <p className="text-[12px] text-[var(--text-2)]">{card.label}</p>
                  <p className="mt-2 font-[family-name:var(--font-geist-mono)] text-[24px] text-[var(--text-0)]">{card.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
                <h2 className="flex items-center gap-2 text-[16px] font-medium text-[var(--text-0)]"><BarChart3 className="size-4" /> Par type d’événement</h2>
                <div className="mt-4 space-y-3">
                  {data.byType.length === 0 && <p className="text-[12px] text-[var(--text-2)]">Aucun événement enregistré.</p>}
                  {data.byType.map((row) => (
                    <div key={row.type} className="flex items-center justify-between gap-3 text-[12px]">
                      <code className="font-[family-name:var(--font-geist-mono)] text-[var(--text-1)]">{row.type}</code>
                      <span className="text-[var(--text-0)]">{row.count}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
                <h2 className="text-[16px] font-medium text-[var(--text-0)]">Par source</h2>
                <div className="mt-4 space-y-3">
                  {data.bySource.length === 0 && <p className="text-[12px] text-[var(--text-2)]">Aucune source enregistrée.</p>}
                  {data.bySource.map((row) => (
                    <div key={row.source} className="flex items-center justify-between gap-3 text-[12px]">
                      <code className="break-all font-[family-name:var(--font-geist-mono)] text-[var(--text-1)]">{row.source}</code>
                      <span className="text-[var(--text-0)]">{row.count}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
              <h2 className="text-[16px] font-medium text-[var(--text-0)]">Derniers événements</h2>
              <table className="mt-4 w-full min-w-[640px] border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[var(--text-2)]">
                    <th className="py-2 pr-4 font-medium">Date</th>
                    <th className="py-2 pr-4 font-medium">Type</th>
                    <th className="py-2 pr-4 font-medium">Source</th>
                    <th className="py-2 pr-4 font-medium">Résultat</th>
                    <th className="py-2 font-medium">Détail</th>
                  </tr>
                </thead>
                <tbody>
                  {data.events.length === 0 && (
                    <tr><td colSpan={5} className="py-4 text-[var(--text-2)]">Aucun événement enregistré.</td></tr>
                  )}
                  {data.events.map((event) => (
                    <tr key={event.id} className="border-b border-[var(--line)] last:border-0">
                      <td className="py-2 pr-4 font-[family-name:var(--font-geist-mono)] text-[var(--text-2)]">{new Date(event.at).toLocaleTimeString('fr-FR')}</td>
                      <td className="py-2 pr-4 text-[var(--text-1)]">{event.type}</td>
                      <td className="py-2 pr-4 text-[var(--text-1)]">{event.source}</td>
                      <td className="py-2 pr-4 text-[var(--text-1)]">{event.ok ? 'Succès' : 'Erreur'}</td>
                      <td className="py-2 text-[var(--text-2)]">{event.detail ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
