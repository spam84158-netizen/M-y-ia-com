import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('merges classes', () => {
    const hidden = false;
    expect(cn('px-2', 'px-4', hidden && 'hidden', 'text-sm')).toBe('px-4 text-sm');
  });
});
