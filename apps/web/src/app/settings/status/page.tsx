import { AppShell } from '@/components/layout/app-shell';
import { FEATURES, GROUP_ORDER } from '@aldetic/config';
import { StatusBadge } from '@aldetic/ui';

export const metadata = { title: 'Statut des fonctionnalités' };

export default function StatusPage() {
  const groups = GROUP_ORDER.map((group) => ({
    group,
    items: FEATURES.filter((f) => f.group === group),
  }));

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Plateforme</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">
            Statut des fonctionnalités
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Source de vérité : <code className="rounded bg-[var(--bg-2)] px-1.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[12px]">packages/config/src/features.ts</code>.
            Un module n’est marqué OPÉRATIONNEL que lorsque ses tests d’acceptation passent. Les modules non construits restent PLANIFIÉ ou BLOQUÉ.
          </p>
        </div>

        <div className="space-y-8">
          {groups.map(({ group, items }) => (
            <section key={group} className="space-y-3">
              <h2 className="text-[13px] font-medium tracking-[0.06em] text-[var(--text-2)] uppercase">{group}</h2>
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)]">
                <div className="hidden grid-cols-[220px_160px_1fr] gap-4 border-b border-[var(--line)] px-4 py-3 text-[12px] font-medium text-[var(--text-2)] md:grid">
                  <div>Module</div>
                  <div>Statut</div>
                  <div>Détail</div>
                </div>
                {items.map((f) => (
                  <div key={f.id} className="grid gap-2 border-b border-[var(--line)] px-4 py-4 last:border-b-0 md:grid-cols-[220px_160px_1fr] md:gap-4 md:items-start">
                    <div>
                      <div className="text-[14px] font-medium text-[var(--text-0)]">{f.name}</div>
                      <div className="mt-0.5 font-[family-name:var(--font-geist-mono)] text-[12px] text-[var(--text-2)]">{f.href}</div>
                    </div>
                    <div><StatusBadge status={f.status} /></div>
                    <div className="text-[13px] leading-6 text-[var(--text-1)]">
                      {f.description}
                      {f.reason ? <div className="mt-1 text-[var(--danger)]">Raison : {f.reason}</div> : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
