import Link from 'next/link';
import { ArrowRight, MessageSquare, Code2, Hammer, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { IntelligenceCore } from '@/components/intelligence-core';
import { Button } from '@aldetic/ui';

const QUICK_ACTIONS = [
  { href: '/chat', label: 'Ouvrir le chat', icon: MessageSquare, description: 'Discuter avec un modèle connecté.' },
  { href: '/code', label: 'Espace code', icon: Code2, description: 'Travailler dans un projet avec l’agent.' },
  { href: '/builder', label: 'Builder', icon: Hammer, description: 'Générer un projet exécutable.' },
  { href: '/research', label: 'Deep Research', icon: Search, description: 'Produire un rapport sourcé.' },
] as const;

export default function HomePage() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-8 md:px-6 md:py-12">
        <section className="grid gap-8 border-b border-[var(--line)] pb-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div className="max-w-[760px]">
            <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Intelligence Core</p>
            <h1 className="mt-4 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.05] tracking-[-0.02em] text-[var(--text-0)] md:text-[48px]">
              Une plateforme. Plusieurs intelligences.
            </h1>
            <p className="mt-4 max-w-[620px] text-[16px] leading-7 text-[var(--text-1)]">
              Discutez, codez, créez et automatisez depuis un espace unique. Les modules non connectés restent visibles avec leur statut réel.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/chat"
                className="flex h-12 min-w-0 flex-1 items-center justify-between rounded-[var(--radius-card)] border border-[var(--line-strong)] bg-[var(--bg-2)] px-4 text-[14px] text-[var(--text-2)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-1)]"
              >
                <span>Décrire une tâche, poser une question...</span>
                <span className="ml-4 inline-flex items-center gap-2 text-[13px] text-[var(--accent)]">
                  Ouvrir <ArrowRight size={14} />
                </span>
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-start lg:justify-end">
            <IntelligenceCore state="idle" size={180} />
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[16px] font-medium text-[var(--text-0)]">Démarrer</h2>
              <span className="text-[12px] text-[var(--text-2)]">Actions réelles</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4 transition-colors hover:border-[var(--line-strong)] hover:bg-[var(--bg-2)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex size-9 items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--bg-2)] text-[var(--text-1)] group-hover:text-[var(--accent)]">
                        <Icon size={18} />
                      </div>
                      <ArrowRight size={16} className="mt-1 text-[var(--text-2)] transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <div className="mt-4 text-[14px] font-medium text-[var(--text-0)]">{action.label}</div>
                    <div className="mt-1 text-[13px] leading-6 text-[var(--text-1)]">{action.description}</div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[16px] font-medium text-[var(--text-0)]">Reprise</h2>
              </div>
              <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--line)] bg-[var(--bg-1)] px-5 py-8">
                <p className="text-[14px] font-medium text-[var(--text-0)]">Aucune activité récente</p>
                <p className="mt-1 max-w-[420px] text-[13px] leading-6 text-[var(--text-1)]">
                  Les conversations et projets récents apparaîtront ici quand vous commencerez à utiliser ALDETIC IA.
                </p>
                <div className="mt-4">
                  <Link href="/chat">
                    <Button variant="secondary" size="sm">Démarrer une conversation</Button>
                  </Link>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[16px] font-medium text-[var(--text-0)]">Crédits</h2>
                <Link href="/settings/billing" className="text-[13px] text-[var(--text-2)] hover:text-[var(--text-0)]">Gérer</Link>
              </div>
              <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="text-[12px] text-[var(--text-2)]">Solde disponible</div>
                    <div className="mt-1 text-[24px] font-semibold tracking-[-0.02em] text-[var(--text-0)]">—</div>
                  </div>
                  <div className="text-right text-[12px] text-[var(--text-2)]">
                    <div>Plan : non connecté</div>
                    <div>Authentification requise</div>
                  </div>
                </div>
                <p className="mt-4 text-[13px] leading-6 text-[var(--text-1)]">
                  Le solde et l’usage réel s’afficheront après connexion et configuration de la facturation (Lot 1/3).
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
