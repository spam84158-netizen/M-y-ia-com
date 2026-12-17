export const BILLING_PERIODS = [1, 3, 12] as const;
export type BillingPeriod = (typeof BILLING_PERIODS)[number];

/**
 * Seule devise de référence disponible tant qu'aucun service de change
 * vérifié n'est configuré. EUR/XOF ne sont pas affichés comme convertis
 * pour éviter d'inventer un taux.
 */
export const BASE_CURRENCY = 'USD' as const;

export interface Plan {
  id: 'free' | 'starter' | 'pro' | 'ultra';
  name: string;
  monthlyUsd: number;
  description: string;
}

export const PLANS: readonly Plan[] = [
  { id: 'free', name: 'Free', monthlyUsd: 0, description: 'Découverte de la plateforme.' },
  { id: 'starter', name: 'Starter', monthlyUsd: 5, description: 'Usage régulier du chat et du code.' },
  { id: 'pro', name: 'Pro', monthlyUsd: 19, description: 'Projets multiples et modèles avancés.' },
  { id: 'ultra', name: 'Ultra', monthlyUsd: 49, description: 'Usage intensif et fonctionnalités avancées.' },
];

export function getPlan(id: string): Plan | undefined {
  return PLANS.find((plan) => plan.id === id);
}

export function isBillingPeriod(value: number): value is BillingPeriod {
  return (BILLING_PERIODS as readonly number[]).includes(value);
}

export function priceFor(plan: Plan, period: BillingPeriod): number {
  return plan.monthlyUsd * period;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: BASE_CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
}
