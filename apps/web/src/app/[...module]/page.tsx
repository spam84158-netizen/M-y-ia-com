import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { FEATURES } from '@aldetic/config';
import { StatusBadge, Button } from '@aldetic/ui';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface Props {
  params: Promise<{ module: string[] }>;
}

export default async function ModulePage({ params }: Props) {
  const { module } = await params;
  const href = '/' + module.join('/');
  const feature = FEATURES.find((f) => f.href === href);

  if (!feature) {
    notFound();
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 text-[13px] text-[var(--text-2)] hover:text-[var(--text-0)]">
            <ArrowLeft size={14} />
            Accueil
          </Link>
        </div>

        <div className="max-w-[720px]">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">{feature.group}</p>
            <StatusBadge status={feature.status} />
          </div>
          <h1 className="mt-4 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">
            {feature.name}
          </h1>
          <p className="mt-4 text-[16px] leading-7 text-[var(--text-1)]">{feature.description}</p>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
          <div className="text-[14px] font-medium text-[var(--text-0)]">État réel du module</div>
          <p className="mt-2 text-[13px] leading-6 text-[var(--text-1)]">
            Ce module n’est pas encore opérationnel. Il est affiché de manière honnête avec son statut actuel, sans données ni actions simulées.
          </p>
          {feature.reason ? (
            <p className="mt-3 text-[13px] leading-6 text-[var(--danger)]">Raison : {feature.reason}</p>
          ) : (
            <p className="mt-3 text-[13px] leading-6 text-[var(--text-2)]">
              Raison : non implémenté dans le lot en cours. Voir <code className="rounded bg-[var(--bg-2)] px-1 py-0.5 font-[family-name:var(--font-geist-mono)] text-[12px]">docs/PLAN.md</code>.
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/settings/status">
              <Button variant="secondary" size="sm">Voir tous les statuts</Button>
            </Link>
            <Link href="/dev/components">
              <Button variant="ghost" size="sm">Design system</Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
            <div className="text-[12px] text-[var(--text-2)]">Prérequis</div>
            <div className="mt-2 text-[13px] leading-6 text-[var(--text-1)]">Implémentation du lot dédié, tests d’acceptation, puis passage en OPÉRATIONNEL.</div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
            <div className="text-[12px] text-[var(--text-2)]">Données</div>
            <div className="mt-2 text-[13px] leading-6 text-[var(--text-1)]">Aucune donnée fictive. Les contenus apparaîtront uniquement quand la source réelle sera branchée.</div>
          </div>
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-4">
            <div className="text-[12px] text-[var(--text-2)]">Transparence</div>
            <div className="mt-2 text-[13px] leading-6 text-[var(--text-1)]">Le statut est piloté par le registre central et reflété dans la navigation et cette page.</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
