import Link from 'next/link';
import { ArrowRight, CreditCard, KeyRound, Shield, SlidersHorizontal, UserRound } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';

const SECTIONS = [
  {
    href: '/settings/status',
    title: 'Statut des fonctionnalités',
    description: 'Voir l’état réel de chaque module (planifié, bloqué, opérationnel).',
    icon: SlidersHorizontal,
  },
  {
    href: '/settings/account',
    title: 'Compte',
    description: 'Identité Supabase réelle, e-mail, mot de passe et déconnexion.',
    icon: UserRound,
  },
  {
    href: '/settings/billing',
    title: 'Abonnement et crédits',
    description: 'Plans publiés en USD et état réel des processeurs de paiement. Aucun solde simulé.',
    icon: CreditCard,
  },
  {
    href: '/settings/security',
    title: 'Sécurité',
    description: 'Session active, déconnexion et contrôles dont le statut dépend du serveur.',
    icon: Shield,
  },
  {
    href: '/api-center',
    title: 'API Center',
    description: 'Configuration des intégrations (présence des variables, jamais de secret) et endpoints réels.',
    icon: KeyRound,
  },
];

export const metadata = { title: 'Réglages' };

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[720px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Réglages</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">Préférences du compte et de la plateforme. Les sections dépendant d’un service non configuré l’indiquent clairement.</p>
        </div>

        <div className="space-y-3">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <Link key={s.href} href={s.href} className="flex items-center gap-4 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4 transition-colors hover:border-[var(--line-strong)] hover:bg-[var(--bg-2)]">
                <div className="flex size-10 items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--bg-2)] text-[var(--text-1)]">
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-medium text-[var(--text-0)]">{s.title}</div>
                  <div className="mt-1 text-[13px] leading-6 text-[var(--text-1)]">{s.description}</div>
                </div>
                <ArrowRight size={16} className="text-[var(--text-2)]" />
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
