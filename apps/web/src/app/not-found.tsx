import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@aldetic/ui';

export default function NotFound() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[720px] flex-col items-start gap-4 px-4 py-16 md:px-6">
        <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">404</p>
        <h1 className="font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] text-[var(--text-0)]">Page introuvable</h1>
        <p className="text-[14px] leading-7 text-[var(--text-1)]">Cette page n’existe pas ou n’est pas encore disponible.</p>
        <Link href="/"><Button variant="secondary">Retour à l’accueil</Button></Link>
      </div>
    </AppShell>
  );
}
