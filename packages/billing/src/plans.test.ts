import { describe, expect, it } from 'vitest';
import { BILLING_PERIODS, PLANS, formatUsd, getPlan, isBillingPeriod, priceFor } from './plans';

describe('billing plans', () => {
  it('exposes the four published plans with unique ids', () => {
    expect(PLANS.map((p) => p.id)).toEqual(['free', 'starter', 'pro', 'ultra']);
    expect(new Set(PLANS.map((p) => p.id)).size).toBe(PLANS.length);
  });

  it('computes price per published period without invented rates', () => {
    const starter = getPlan('starter');
    expect(starter).toBeDefined();
    if (!starter) return;
    for (const period of BILLING_PERIODS) {
      expect(priceFor(starter, period)).toBe(starter.monthlyUsd * period);
    }
    expect(isBillingPeriod(3)).toBe(true);
    expect(isBillingPeriod(7)).toBe(false);
    expect(formatUsd(19)).toContain('19');
  });
});
