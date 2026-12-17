'use client';

import * as React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ModelComparator } from '@/components/models/model-comparator';
import { cn } from '@/lib/cn';

type ModelRow = {
  id: string; provider: string; label: string; contextWindow: number;
  modalitiesIn: string[]; modalitiesOut: string[]; capabilities: string[];
  pricing: { inputPer1M: number; outputPer1M: number } | null;
  contentPolicy: string; status: 'connected' | 'unconfigured' | 'down'; verifiedAt: string; notes?: string;
};
type ProviderRow = { id: string; name: string; envVar: string; status: string; message: string };

const STATUS_LABEL: Record<string, string> = { connected: 'Configuré', unconfigured: 'Non configuré', down: 'Indisponible' };

export default function ModelsPage() {
  const [models, setModels] = React.useState<ModelRow[]>([]);
  const [providers, setProviders] = React.useState<ProviderRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/models', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { models: ModelRow[]; providers: ProviderRow[] };
        setModels(data.models || []);
        setProviders(data.providers || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur de chargement.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Intelligence</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Model Center</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Registre des modèles et fournisseurs. Le statut reflète la configuration réelle des variables d’environnement côté serveur. Aucun modèle n’est marqué opérationnel sans clé configurée.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-[16px] font-medium text-[var(--text-0)]">Fournisseurs</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {loading ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-[var(--radius-card)] bg-[var(--bg-2)]" />) : null}
            {error ? <div className="rounded-[var(--radius-card)] border border-[var(--danger)]/30 bg-[var(--danger)]/5 p-4 text-[13px] text-[var(--danger)]">{error}</div> : null}
            {!loading && !error && providers.map((p) => (
              <div key={p.id} className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[14px] font-medium text-[var(--text-0)]">{p.name}</div>
                  <span className={cn('inline-flex items-center gap-2 text-[12px]', p.status === 'connected' ? 'text-[var(--success)]' : 'text-[var(--text-2)]')}>
                    <span className={cn('size-1.5 rounded-full', p.status === 'connected' ? 'bg-[var(--success)]' : 'bg-[var(--text-2)]')} />
                    {STATUS_LABEL[p.status] ?? p.status}
                  </span>
                </div>
                <div className="mt-2 font-[family-name:var(--font-geist-mono)] text-[12px] text-[var(--text-2)]">{p.envVar}</div>
                <div className="mt-2 text-[13px] leading-6 text-[var(--text-1)]">{p.message}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Modèles</h2>
            <span className="text-[12px] text-[var(--text-2)]">{models.length} modèles référencés</span>
          </div>
          <div className="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)]">
            <table className="w-full min-w-[860px] text-left text-[13px]">
              <thead className="border-b border-[var(--line)] text-[12px] text-[var(--text-2)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Modèle</th>
                  <th className="px-4 py-3 font-medium">Fournisseur</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium">Contexte</th>
                  <th className="px-4 py-3 font-medium">Prix / 1M (in/out)</th>
                  <th className="px-4 py-3 font-medium">Capacités</th>
                  <th className="px-4 py-3 font-medium">Mode Libre</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-2)]">Chargement du registre...</td></tr>
                ) : models.map((m) => (
                  <tr key={m.id} className="border-b border-[var(--line)] last:border-b-0 align-top">
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--text-0)]">{m.label}</div>
                      <div className="mt-0.5 font-[family-name:var(--font-geist-mono)] text-[11px] text-[var(--text-2)]">{m.id}</div>
                      {m.notes && <div className="mt-1 text-[12px] text-[var(--text-2)]">{m.notes}</div>}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-1)]">{m.provider}</td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-2', m.status === 'connected' ? 'text-[var(--success)]' : 'text-[var(--text-2)]')}>
                        <span className={cn('size-1.5 rounded-full', m.status === 'connected' ? 'bg-[var(--success)]' : m.status === 'down' ? 'bg-[var(--danger)]' : 'bg-[var(--text-2)]')} />
                        {STATUS_LABEL[m.status] ?? m.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-1)]">{m.contextWindow.toLocaleString('fr-FR')}</td>
                    <td className="px-4 py-3 text-[var(--text-1)]">{m.pricing ? `$${m.pricing.inputPer1M} / $${m.pricing.outputPer1M}` : 'Variable'}</td>
                    <td className="px-4 py-3 text-[var(--text-1)]">{m.capabilities.join(', ')}</td>
                    <td className="px-4 py-3 text-[var(--text-1)]">{m.contentPolicy === 'mature_allowed' ? 'Éligible (policy)' : 'Non'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[12px] leading-6 text-[var(--text-2)]">
            Les valeurs (contexte/prix/capacités) sont des informations de registre à vérifier avant production (voir <code className="font-[family-name:var(--font-geist-mono)]">docs/PROVIDERS.md</code>). Le routage réel n’utilise que les fournisseurs dont la clé est configurée.
          </p>
        </section>

        <ModelComparator models={models} />
      </div>
    </AppShell>
  );
}
