'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, BadgeCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge, Button } from '@aldetic/ui';
import { formatUsd, type BillingPeriod, type Plan } from '@aldetic/billing';

interface BillingConfig {
  ok: boolean;
  currency: 'USD';
  periods: readonly BillingPeriod[];
  plans: readonly Plan[];
  payment: {
    stripe: { configured: boolean };
    mobileMoney: { configured: boolean };
    checkout: 'CONFIGURÉ' | 'BLOQUÉ';
    reason: string | null;
  };
  credits: {
    balance: null;
    ledger: string;
    reason: string;
  };
  notes: readonly string[];
}

export default function BillingPage() {
  const [config, setConfig] = React.useState<BillingConfig | null>(null);
  const [period, setPeriod] = React.useState<BillingPeriod>(1);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/billing/config', { cache: 'no-store' });
        if (!res.ok) throw new Error(`Configuration indisponible (${res.status}).`);
        setConfig((await res.json()) as BillingConfig);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur réseau.');
      }
    })();
  }, []);

  if (error) {
    return (
      <AppShell>
        <div className="mx-auto flex w-full max-w-[920px] flex-col gap-4 px-4 py-8 md:px-6">
          <h1 className="font-[family-name:var(--font-instrument-serif)] text-[40px] text-[var(--text-0)]">Abonnement et crédits</h1>
          <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5 text-[13px] text-[var(--danger)]"><AlertCircle size={16} />{error}</div>
        </div>
      </AppShell>
    );
  }

  if (!config) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-[920px] px-4 py-10 text-[13px] text-[var(--text-2)] md:px-6">Chargement des plans…</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] text-[var(--text-0)]">Abonnement et crédits</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">Plans publics publiés par l’application. Aucun solde, paiement ou facture n’est affiché sans source réelle.</p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-0)]">Période</div>
              <div className="mt-1 text-[12px] text-[var(--text-2)]">Prix de référence en {config.currency}. EUR/XOF non convertis.</div>
            </div>
            <div className="flex gap-2">
              {config.periods.map((value) => (
                <Button key={value} variant={value === period ? 'primary' : 'secondary'} size="sm" onClick={() => setPeriod(value)}>
                  {value} mois
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {config.plans.map((plan) => (
            <div key={plan.id} className="flex flex-col rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-medium text-[var(--text-0)]">{plan.name}</span>
                {plan.id === 'pro' && <Badge>Recommandé</Badge>}
              </div>
              <div className="mt-4 text-[32px] leading-none text-[var(--text-0)]">{formatUsd(plan.monthlyUsd * period)}</div>
              <div className="mt-1 text-[12px] text-[var(--text-2)]">pour {period} mois</div>
              <p className="mt-4 text-[13px] leading-6 text-[var(--text-1)]">{plan.description}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <div className="flex items-center gap-2 text-[14px] font-medium text-[var(--text-0)]">
              {config.payment.checkout === 'CONFIGURÉ' ? <BadgeCheck size={16} className="text-[var(--success)]" /> : <AlertCircle size={16} className="text-[var(--warning)]" />}
              Paiements
            </div>
            <p className="mt-3 text-[13px] leading-6 text-[var(--text-1)]">{config.payment.reason ?? 'Processeur de paiement disponible.'}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
              <span className="text-[var(--text-2)]">Stripe :</span>
              <span className={config.payment.stripe.configured ? 'text-[var(--success)]' : 'text-[var(--text-1)]'}>{config.payment.stripe.configured ? 'configuré' : 'non configuré'}</span>
              <span className="text-[var(--text-2)]">Mobile Money :</span>
              <span className={config.payment.mobileMoney.configured ? 'text-[var(--success)]' : 'text-[var(--text-1)]'}>{config.payment.mobileMoney.configured ? 'configuré' : 'non configuré'}</span>
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <div className="text-[14px] font-medium text-[var(--text-0)]">Crédits</div>
            <div className="mt-3 text-[13px] leading-6 text-[var(--text-1)]">Solde : <span className="text-[var(--text-0)]">non disponible</span></div>
            <p className="mt-2 text-[13px] leading-6 text-[var(--text-2)]">{config.credits.reason}</p>
            <div className="mt-4"><Link href="/settings/status" className="text-[12px] text-[var(--accent)] hover:underline">Voir le statut des modules</Link></div>
          </div>
        </div>

        <div className="space-y-1 text-[12px] leading-6 text-[var(--text-2)]">
          {config.notes.map((note) => <p key={note}>{note}</p>)}
          <p>Le bouton d’achat n’est pas affiché tant que le checkout n’est pas réellement configuré et testé.</p>
        </div>
      </div>
    </AppShell>
  );
}
