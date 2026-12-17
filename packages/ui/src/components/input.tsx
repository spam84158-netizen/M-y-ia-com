import * as React from 'react';
import { cn } from '../lib/cn';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, type = 'text', ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-10 w-full rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 text-[14px] text-[var(--text-0)] placeholder:text-[var(--text-2)] transition-[border-color,background-color] duration-[var(--duration-fast)] hover:border-[var(--line-strong)] focus-visible:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
});
