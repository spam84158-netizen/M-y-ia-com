import { NextResponse } from 'next/server';
import { BASE_CURRENCY, BILLING_PERIODS, PLANS } from '@aldetic/billing';
import { isIntegrationConfigured } from '@/lib/integrations';

export const runtime = 'nodejs';

export async function GET() {
  const stripe = isIntegrationConfigured('stripe');
  const mobileMoney = isIntegrationConfigured('mobile-money');
  const checkoutReady = stripe || mobileMoney;

  return NextResponse.json({
    ok: true,
    currency: BASE_CURRENCY,
    periods: BILLING_PERIODS,
    plans: PLANS,
    payment: {
      stripe: { configured: stripe },
      mobileMoney: { configured: mobileMoney },
      checkout: checkoutReady ? 'CONFIGURÉ' : 'BLOQUÉ',
      reason: checkoutReady
        ? null
        : 'Aucun processeur de paiement configuré (STRIPE_SECRET_KEY ou MOBILE_MONEY_API_KEY).',
    },
    credits: {
      balance: null,
      ledger: 'BLOQUÉ',
      reason: 'credit_ledger non migré dans Supabase : aucun solde réel ne peut être affiché.',
    },
    notes: [
      'Les prix sont publiés en USD de référence. EUR/XOF ne sont pas convertis tant qu’aucun service de change vérifié n’est configuré.',
      'Aucun paiement ni crédit n’est simulé.',
    ],
  });
}
