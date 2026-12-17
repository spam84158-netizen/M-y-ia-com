'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  asChild?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] text-[#141415] hover:brightness-110 active:brightness-95 border border-transparent',
  secondary:
    'bg-transparent text-[var(--text-0)] border border-[var(--line-strong)] hover:bg-[var(--bg-3)]',
  ghost:
    'bg-transparent text-[var(--text-1)] border border-transparent hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]',
  danger:
    'bg-transparent text-[var(--danger)] border border-[rgba(229,88,79,0.4)] hover:bg-[rgba(229,88,79,0.1)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] gap-2',
  md: 'h-10 px-4 text-[14px] gap-2',
  lg: 'h-12 px-5 text-[14px] gap-3',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', loading = false, asChild = false, disabled, children, ...props },
  ref,
) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-[var(--radius-control)] font-medium transition-[background-color,border-color,color,filter] duration-[var(--duration-fast)] ease-[var(--ease-standard)] disabled:pointer-events-none disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
          />
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </Comp>
  );
});
