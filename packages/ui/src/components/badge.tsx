import type * as React from 'react';
import { cn } from '../lib/cn';

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--bg-3)] text-[var(--text-1)] border-[var(--line)]',
  accent: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[rgba(212,175,106,0.3)]',
  success: 'bg-[rgba(63,182,139,0.12)] text-[var(--success)] border-[rgba(63,182,139,0.3)]',
  warning: 'bg-[rgba(224,162,59,0.12)] text-[var(--warning)] border-[rgba(224,162,59,0.3)]',
  danger: 'bg-[rgba(229,88,79,0.12)] text-[var(--danger)] border-[rgba(229,88,79,0.3)]',
  info: 'bg-[rgba(91,157,240,0.12)] text-[var(--info)] border-[rgba(91,157,240,0.3)]',
};

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[var(--radius-round)] border px-2 py-1 text-[12px] font-medium leading-none',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
