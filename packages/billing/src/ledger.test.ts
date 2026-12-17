import { describe, expect, it } from 'vitest';
import { EMPTY_LEDGER, applyLedger, applyLedgerEntry } from './ledger';

describe('credit ledger (pure domain)', () => {
  it('holds then captures consumed credits', () => {
    const result = applyLedger([
      { id: 'g1', type: 'grant', amount: 1000 },
      { id: 'h1', type: 'hold', amount: 300 },
      { id: 'c1', type: 'capture', amount: 300 },
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.available).toBe(700);
    expect(result.state.held).toBe(0);
  });

  it('releases a hold back to available balance', () => {
    const result = applyLedger([
      { id: 'g1', type: 'grant', amount: 500 },
      { id: 'h1', type: 'hold', amount: 200 },
      { id: 'r1', type: 'release', amount: 200 },
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.available).toBe(500);
    expect(result.state.held).toBe(0);
  });

  it('rejects duplicate ids, invalid amounts and insufficient holds', () => {
    const first = applyLedgerEntry(EMPTY_LEDGER, { id: 'g1', type: 'grant', amount: 100 });
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    expect(applyLedgerEntry(first.state, { id: 'g1', type: 'grant', amount: 100 }).ok).toBe(false);
    expect(applyLedgerEntry(first.state, { id: 'g2', type: 'grant', amount: 0 }).ok).toBe(false);
    expect(applyLedgerEntry(first.state, { id: 'h1', type: 'hold', amount: 101 }).ok).toBe(false);
  });

  it('rejects capture beyond held amount and refund beyond available', () => {
    const result = applyLedger([
      { id: 'g1', type: 'grant', amount: 100 },
      { id: 'h1', type: 'hold', amount: 40 },
      { id: 'c1', type: 'capture', amount: 41 },
    ]);
    expect(result.ok).toBe(false);

    const refund = applyLedger([
      { id: 'g1', type: 'grant', amount: 100 },
      { id: 'rf1', type: 'refund', amount: 101 },
    ]);
    expect(refund.ok).toBe(false);
  });
});
