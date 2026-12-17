'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { FEATURES, GROUP_ORDER, PRIMARY_NAV, getFeatureIcon } from './nav-config';
import { useUIStore } from '@/stores/ui-store';
import { cn } from '@/lib/cn';
import { StatusBadge } from '@aldetic/ui';
import { CommandPalette } from './command-palette';

function BrandMark({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 px-3 py-2" aria-label="ALDETIC IA accueil">
      <div className="relative flex size-8 shrink-0 items-center justify-center rounded-[10px] border border-[var(--line-strong)] bg-[var(--bg-2)]">
        <span className="size-2 rounded-full bg-[var(--accent)]" />
        <span className="absolute inset-0 rounded-[10px] ring-1 ring-inset ring-[rgba(212,175,106,0.18)]" />
      </div>
      {!collapsed ? (
        <div className="min-w-0">
          <div className="text-[14px] font-semibold tracking-[0.02em] text-[var(--text-0)]">ALDETIC IA</div>
          <div className="text-[11px] text-[var(--text-2)]">Intelligence platform</div>
        </div>
      ) : null}
    </Link>
  );
}

function NavLink({
  href,
  icon: Icon,
  label,
  collapsed,
  active,
}: {
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  collapsed?: boolean;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={cn(
        'group flex h-10 items-center gap-3 rounded-[var(--radius-control)] px-3 text-[14px] transition-colors duration-[var(--duration-fast)]',
        active
          ? 'bg-[var(--accent-soft)] text-[var(--text-0)]'
          : 'text-[var(--text-1)] hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]',
      )}
    >
      <Icon size={18} className={cn('shrink-0', active ? 'text-[var(--accent)]' : '')} />
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme, sidebarCollapsed, toggleSidebar, setCommandOpen } = useUIStore();
  const [mobileMoreOpen, setMobileMoreOpen] = React.useState(false);

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  React.useEffect(() => {
    setMobileMoreOpen(false);
  }, [pathname]);

  const grouped = React.useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: FEATURES.filter((f) => f.group === group),
    }));
  }, []);

  return (
    <div className="min-h-dvh bg-[var(--bg-0)] text-[var(--text-0)]">
      <CommandPalette />
      <div className="flex min-h-dvh">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            'hidden border-r border-[var(--line)] bg-[var(--bg-1)] lg:flex lg:flex-col',
            sidebarCollapsed ? 'w-[var(--sidebar-rail)]' : 'w-[var(--sidebar-width)]',
          )}
        >
          <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-2">
            <BrandMark collapsed={sidebarCollapsed} />
            {!sidebarCollapsed ? (
              <button
                onClick={toggleSidebar}
                className="inline-flex size-8 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-2)] hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]"
                aria-label="Réduire la barre latérale"
              >
                <ChevronLeft size={16} />
              </button>
            ) : null}
          </div>
          {sidebarCollapsed ? (
            <div className="flex justify-center border-b border-[var(--line)] py-2">
              <button
                onClick={toggleSidebar}
                className="inline-flex size-8 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-2)] hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]"
                aria-label="Agrandir la barre latérale"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          ) : null}

          <div className="flex-1 overflow-y-auto px-2 py-3 scrollbar-thin">
            <div className="space-y-1">
              {PRIMARY_NAV.map((item) => (
                <NavLink
                  key={item.id}
                  href={item.href}
                  icon={item.icon}
                  label={item.label}
                  collapsed={sidebarCollapsed}
                  active={pathname === item.href}
                />
              ))}
            </div>

            {!sidebarCollapsed ? (
              <div className="mt-6 space-y-5">
                {grouped.map(({ group, items }) => (
                  <div key={group}>
                    <div className="mb-2 px-3 text-[11px] font-medium tracking-[0.06em] text-[var(--text-2)] uppercase">
                      {group}
                    </div>
                    <div className="space-y-1">
                      {items.map((f) => {
                        const Icon = getFeatureIcon(f.id);
                        return (
                          <NavLink
                            key={f.id}
                            href={f.href}
                            icon={Icon}
                            label={f.name}
                            collapsed={false}
                            active={pathname === f.href}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-1 border-t border-[var(--line)] pt-4">
                {FEATURES.slice(0, 8).map((f) => {
                  const Icon = getFeatureIcon(f.id);
                  return (
                    <NavLink key={f.id} href={f.href} icon={Icon} label={f.name} collapsed active={pathname === f.href} />
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--line)] p-2">
            <button
              onClick={toggleTheme}
              className="flex h-10 w-full items-center gap-3 rounded-[var(--radius-control)] px-3 text-[14px] text-[var(--text-1)] hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]"
              aria-label="Changer de thème"
              title={sidebarCollapsed ? 'Thème' : undefined}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              {!sidebarCollapsed ? <span>{theme === 'dark' ? 'Thème clair' : 'Thème sombre'}</span> : null}
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-[var(--line)] bg-[rgba(10,10,11,0.82)] px-4 backdrop-blur md:px-6">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <BrandMark />
              </div>
              <button
                onClick={() => setCommandOpen(true)}
                className="hidden h-9 w-[280px] items-center gap-2 rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 text-[13px] text-[var(--text-2)] hover:border-[var(--line-strong)] hover:text-[var(--text-1)] md:inline-flex"
                aria-label="Ouvrir la palette de commandes"
              >
                <Search size={14} />
                <span className="flex-1 text-left">Rechercher...</span>
                <kbd className="rounded border border-[var(--line)] bg-[var(--bg-1)] px-1.5 py-0.5 text-[11px] text-[var(--text-2)]">
                  Ctrl K
                </kbd>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCommandOpen(true)}
                className="inline-flex size-9 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-1)] hover:bg-[var(--bg-3)] md:hidden"
                aria-label="Rechercher"
              >
                <Search size={18} />
              </button>
              <button
                onClick={toggleTheme}
                className="inline-flex size-9 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-1)] hover:bg-[var(--bg-3)] lg:hidden"
                aria-label="Changer de thème"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <div className="ml-1 hidden items-center gap-2 rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-1.5 text-[12px] text-[var(--text-1)] sm:flex">
                <span className="text-[var(--text-2)]">Crédits</span>
                <span className="font-medium text-[var(--text-0)]">—</span>
              </div>
              <Link
                href="/login"
                title="Connexion"
                aria-label="Connexion"
                className="ml-1 flex size-8 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--bg-2)] text-[12px] font-medium text-[var(--text-1)] hover:border-[var(--accent)] hover:text-[var(--text-0)]"
              >
                A
              </Link>
            </div>
          </header>

          <main className="flex-1 pb-20 lg:pb-0">{children}</main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[rgba(17,17,19,0.94)] backdrop-blur lg:hidden" aria-label="Navigation principale">
        <div className="mx-auto grid max-w-[560px] grid-cols-5 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link key={item.id} href={item.href} className="flex flex-col items-center gap-1 py-1 text-[11px]">
                <Icon size={20} className={active ? 'text-[var(--accent)]' : 'text-[var(--text-2)]'} />
                <span className={active ? 'text-[var(--text-0)]' : 'text-[var(--text-2)]'}>{item.label}</span>
              </Link>
            );
          })}
          <button onClick={() => setMobileMoreOpen(true)} className="flex flex-col items-center gap-1 py-1 text-[11px]">
            <Menu size={20} className="text-[var(--text-2)]" />
            <span className="text-[var(--text-2)]">Plus</span>
          </button>
        </div>
      </nav>

      {/* Mobile more sheet */}
      {mobileMoreOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-[rgba(0,0,0,0.5)]" aria-label="Fermer" onClick={() => setMobileMoreOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-[16px] border-t border-[var(--line)] bg-[var(--bg-1)] p-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[var(--shadow-float)]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-[16px] font-medium text-[var(--text-0)]">Tous les modules</div>
                <div className="text-[13px] text-[var(--text-2)]">Les modules non construits affichent un statut honnête.</div>
              </div>
              <button onClick={() => setMobileMoreOpen(false)} className="inline-flex size-9 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-1)] hover:bg-[var(--bg-3)]" aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-5">
              {grouped.map(({ group, items }) => (
                <div key={group}>
                  <div className="mb-2 text-[11px] font-medium tracking-[0.06em] text-[var(--text-2)] uppercase">{group}</div>
                  <div className="space-y-1">
                    {items.map((f) => {
                      const Icon = getFeatureIcon(f.id);
                      return (
                        <Link key={f.id} href={f.href} className="flex items-center gap-3 rounded-[var(--radius-control)] px-2 py-2 hover:bg-[var(--bg-3)]">
                          <Icon size={18} className="text-[var(--text-1)]" />
                          <span className="flex-1 text-[14px] text-[var(--text-0)]">{f.name}</span>
                          <StatusBadge status={f.status} />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
