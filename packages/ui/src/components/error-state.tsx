import type { ReactNode } from 'react';

export function ErrorState({
  title = 'Une erreur est survenue',
  description,
  action,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="rounded-[var(--radius-card)] border border-[rgba(229,88,79,0.35)] bg-[rgba(229,88,79,0.06)] px-4 py-4"
    >
      <h3 className="text-[14px] font-medium text-[var(--danger)]">{title}</h3>
      <p className="mt-1 text-[13px] leading-6 text-[var(--text-1)]">{description}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
