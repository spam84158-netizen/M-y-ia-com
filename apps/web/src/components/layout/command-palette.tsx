'use client';

import { Command } from 'cmdk';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { Search } from 'lucide-react';
import { FEATURES, getFeatureIcon } from './nav-config';
import { useUIStore } from '@/stores/ui-store';

export function CommandPalette() {
  const router = useRouter();
  const { commandOpen, setCommandOpen } = useUIStore();

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
      if (e.key === 'Escape') setCommandOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, setCommandOpen]);

  const run = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  if (!commandOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-[rgba(0,0,0,0.45)]" aria-label="Fermer la palette" onClick={() => setCommandOpen(false)} />
      <div className="relative mx-auto mt-[12vh] w-[min(640px,calc(100vw-32px))] overflow-hidden rounded-[var(--radius-modal)] border border-[var(--line-strong)] bg-[var(--bg-1)] shadow-[var(--shadow-float)]">
        <Command label="Palette de commandes" className="w-full">
          <div className="flex items-center gap-3 border-b border-[var(--line)] px-4">
            <Search size={16} className="shrink-0 text-[var(--text-2)]" />
            <Command.Input
              autoFocus
              placeholder="Rechercher un module ou une action..."
              className="h-12 w-full bg-transparent text-[14px] text-[var(--text-0)] outline-none placeholder:text-[var(--text-2)]"
            />
          </div>
          <Command.List className="max-h-[360px] overflow-y-auto p-2 scrollbar-thin">
            <Command.Empty className="px-3 py-8 text-center text-[13px] text-[var(--text-2)]">
              Aucun résultat.
            </Command.Empty>
            <Command.Group heading="Navigation" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-[var(--text-2)] [&_[cmdk-group-heading]]:uppercase">
              {FEATURES.map((f) => {
                const Icon = getFeatureIcon(f.id);
                return (
                  <Command.Item
                    key={f.id}
                    value={`${f.name} ${f.group} ${f.description}`}
                    onSelect={() => run(f.href)}
                    className="flex cursor-pointer items-center gap-3 rounded-[var(--radius-control)] px-3 py-2 text-[14px] text-[var(--text-1)] aria-selected:bg-[var(--bg-3)] aria-selected:text-[var(--text-0)]"
                  >
                    <Icon size={16} className="text-[var(--text-2)]" />
                    <span className="flex-1">{f.name}</span>
                    <span className="text-[12px] text-[var(--text-2)]">{f.status}</span>
                  </Command.Item>
                );
              })}
            </Command.Group>
          </Command.List>
          <div className="flex items-center justify-between border-t border-[var(--line)] px-4 py-2 text-[11px] text-[var(--text-2)]">
            <span>Naviguer avec ↑ ↓</span>
            <span>Entrée pour ouvrir · Esc pour fermer</span>
          </div>
        </Command>
      </div>
    </div>
  );
}
