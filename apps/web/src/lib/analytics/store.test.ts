import { describe, expect, it } from 'vitest';
import { UsageStore, usageEventSchema } from './store';

describe('usage store', () => {
  it('validates events with Zod', () => {
    expect(usageEventSchema.safeParse({ type: 'unknown', source: 'test', ok: true }).success).toBe(false);
    expect(usageEventSchema.safeParse({ type: 'chat.send', source: 'web', ok: true, durationMs: 12 }).success).toBe(true);
  });

  it('aggregates real recorded events only', () => {
    const store = new UsageStore();
    store.record({ id: 'a', type: 'chat.send', source: 'web', ok: true, durationMs: 100 });
    store.record({ id: 'b', type: 'chat.send', source: 'web', ok: false, durationMs: 300 });
    store.record({ id: 'c', type: 'knowledge.query', source: 'web', ok: true });
    const summary = store.summary();

    expect(summary.total).toBe(3);
    expect(summary.errors).toBe(1);
    expect(summary.errorRate).toBe(33.3);
    expect(summary.averageDurationMs).toBe(200);
    expect(summary.byType.find((row) => row.type === 'chat.send')?.count).toBe(2);
    expect(summary.lastEventAt).toBeTypeOf('string');
  });

  it('deduplicates by id so retries are not counted twice', () => {
    const store = new UsageStore();
    const event = { id: 'same', type: 'media.generate' as const, source: 'web', ok: true };
    store.record(event);
    store.record(event);
    expect(store.summary().total).toBe(1);
  });
});
