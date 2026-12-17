'use client';

import { Bell, Copy, Plus, Search, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge, Button, EmptyState, ErrorState, Input, Skeleton, StatusBadge, Textarea } from '@aldetic/ui';
import { IntelligenceCore } from '@/components/intelligence-core';

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-b border-[var(--line)] pb-8">
      <div>
        <h2 className="text-[16px] font-medium text-[var(--text-0)]">{title}</h2>
        <p className="mt-1 text-[13px] leading-6 text-[var(--text-1)]">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default function ComponentsPage() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="space-y-2">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Système de design</p>
          <h1 className="font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">
            Composants
          </h1>
          <p className="max-w-[720px] text-[14px] leading-7 text-[var(--text-1)]">
            Page interne de référence (Lot 0). Tous les composants utilisent les tokens de <code className="rounded bg-[var(--bg-2)] px-1.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[12px]">packages/ui/tokens.css</code>.
          </p>
        </div>

        <Section title="Boutons" description="Variantes, tailles, état chargement et désactivé.">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="primary" loading>Chargement</Button>
            <Button variant="secondary" disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" variant="secondary">Small</Button>
            <Button size="md" variant="secondary">Medium</Button>
            <Button size="lg" variant="secondary">Large</Button>
            <Button variant="secondary"><Plus size={16} />Avec icône</Button>
          </div>
        </Section>

        <Section title="Champs" description="Input et textarea auto-extensible, avec placeholder.">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-[13px] text-[var(--text-1)]">
              <span>Nom du projet</span>
              <Input placeholder="Mon projet ALDETIC" />
            </label>
            <label className="space-y-2 text-[13px] text-[var(--text-1)]">
              <span>Recherche</span>
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-2)]" />
                <Input className="pl-9" placeholder="Rechercher..." />
              </div>
            </label>
            <label className="space-y-2 text-[13px] text-[var(--text-1)] md:col-span-2">
              <span>Message</span>
              <Textarea placeholder="Décrivez votre demande..." />
            </label>
          </div>
        </Section>

        <Section title="Badges & statuts" description="Le système de statuts est la source de vérité pour l’honnêteté produit.">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="neutral">Neutral</Badge>
            <Badge tone="accent">Accent</Badge>
            <Badge tone="success">Succès</Badge>
            <Badge tone="warning">Avertissement</Badge>
            <Badge tone="danger">Danger</Badge>
            <Badge tone="info">Info</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status="PLANIFIÉ" />
            <StatusBadge status="DÉVELOPPÉ" />
            <StatusBadge status="BRANCHÉ" />
            <StatusBadge status="OPÉRATIONNEL" />
            <StatusBadge status="BLOQUÉ" />
          </div>
        </Section>

        <Section title="États" description="Chargement, vide et erreur — obligatoires sur chaque écran.">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
              <div className="text-[13px] text-[var(--text-2)]">Chargement</div>
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
            <EmptyState
              icon={<Bell size={20} />}
              title="Aucune notification"
              description="Les notifications réelles apparaîtront ici. Rien n’est simulé."
              action={<Button size="sm" variant="secondary">Action utile</Button>}
            />
            <ErrorState
              description="Impossible de charger cette ressource. Vérifiez la connexion ou la configuration."
              action={<Button size="sm" variant="secondary">Réessayer</Button>}
            />
          </div>
        </Section>

        <Section title="Intelligence Core" description="Animation pilotée par état réel. Statique si prefers-reduced-motion.">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(['idle', 'thinking', 'coding', 'error'] as const).map((state) => (
              <div key={state} className="flex items-center justify-center rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
                <IntelligenceCore state={state} size={140} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Surfaces & typographie" description="Hiérarchie par taille/graisse/espace. Pas d’ombres par défaut.">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
              <div className="text-[12px] tracking-[0.06em] text-[var(--text-2)] uppercase">Label</div>
              <div className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-[var(--text-0)]">Titre de section</div>
              <p className="mt-2 text-[14px] leading-7 text-[var(--text-1)]">Texte de corps en Geist Sans. La lisibilité prime sur la décoration. Les surfaces flottantes seules peuvent porter une ombre.</p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
              <div className="text-[12px] tracking-[0.06em] text-[var(--text-2)] uppercase">Code</div>
              <pre className="mt-3 overflow-x-auto rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-0)] p-4 font-[family-name:var(--font-geist-mono)] text-[13px] leading-6 text-[var(--text-1)]">
{`const status = "OPÉRATIONNEL";
// seulement si les tests passent`}
              </pre>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="ghost"><Copy size={14} />Copier</Button>
                <Button size="sm" variant="ghost"><Trash2 size={14} />Supprimer</Button>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
