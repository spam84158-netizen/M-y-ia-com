import type { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-[var(--line)] bg-[var(--bg-1)] px-6 py-12 text-center">
      {icon ? <div className="text-[var(--text-2)]">{icon}</div> : null}
      <div className="space-y-1">
        <h3 className="text-[16px] font-medium text-[var(--text-0)]">{title}</h3>
        <p className="max-w-[420px] text-[13px] leading-6 text-[var(--text-1)]">{description}</p>
      </div>
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}
