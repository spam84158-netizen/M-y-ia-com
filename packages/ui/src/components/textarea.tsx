'use client';

import * as React from 'react';
import { cn } from '../lib/cn';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, onInput, ...props },
  ref,
) {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null);

  const setRefs = (node: HTMLTextAreaElement | null) => {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
  };

  const resize = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  React.useEffect(() => {
    resize();
  });

  return (
    <textarea
      ref={setRefs}
      onInput={(e) => {
        resize();
        onInput?.(e);
      }}
      className={cn(
        'flex min-h-[96px] w-full resize-none rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 text-[14px] text-[var(--text-0)] placeholder:text-[var(--text-2)] transition-[border-color] duration-[var(--duration-fast)] hover:border-[var(--line-strong)] focus-visible:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
});
