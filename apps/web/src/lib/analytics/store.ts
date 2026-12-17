import { z } from 'zod';

export const USAGE_EVENT_TYPES = [
  'chat.send',
  'media.generate',
  'knowledge.import',
  'knowledge.query',
  'workflow.run',
  'analytics.view',
  'admin.view',
] as const;

export const usageEventSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  type: z.enum(USAGE_EVENT_TYPES),
  source: z.string().min(1).max(80),
  ok: z.boolean(),
  durationMs: z.number().int().min(0).max(3_600_000).optional(),
  detail: z.string().max(240).optional(),
  at: z.string().datetime().optional(),
});

export type UsageEventInput = z.infer<typeof usageEventSchema>;
export type UsageEvent = Required<Pick<UsageEventInput, 'id' | 'type' | 'source' | 'ok' | 'at'>> &
  Pick<UsageEventInput, 'durationMs' | 'detail'>;

export interface UsageSummary {
  total: number;
  errors: number;
  errorRate: number;
  averageDurationMs: number | null;
  byType: Array<{ type: (typeof USAGE_EVENT_TYPES)[number]; count: number }>;
  bySource: Array<{ source: string; count: number }>;
  lastEventAt: string | null;
  scope: string;
}

function countBy<T extends string>(values: T[]): Array<{ key: T; count: number }> {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

/** Stockage réel mais volatile : limited au processus courant, jamais présenté comme persistant. */
export class UsageStore {
  private readonly events: UsageEvent[] = [];
  private readonly seen = new Map<string, UsageEvent>();

  constructor(private readonly limit = 500) {}

  record(input: UsageEventInput): UsageEvent {
    const parsed = usageEventSchema.parse(input);
    const id = parsed.id ?? crypto.randomUUID();
    const duplicate = this.seen.get(id);
    if (duplicate) return duplicate;

    const event: UsageEvent = {
      id,
      type: parsed.type,
      source: parsed.source,
      ok: parsed.ok,
      at: parsed.at ?? new Date().toISOString(),
      ...(parsed.durationMs === undefined ? {} : { durationMs: parsed.durationMs }),
      ...(parsed.detail === undefined ? {} : { detail: parsed.detail }),
    };

    this.seen.set(id, event);
    this.events.push(event);
    if (this.events.length > this.limit) {
      const removed = this.events.shift();
      if (removed) this.seen.delete(removed.id);
    }
    return event;
  }

  summary(): UsageSummary {
    const byType = countBy(this.events.map((event) => event.type)).map(({ key, count }) => ({ type: key, count }));
    const bySource = countBy(this.events.map((event) => event.source)).map(({ key, count }) => ({ source: key, count }));
    const durations = this.events.flatMap((event) => (event.durationMs === undefined ? [] : [event.durationMs]));
    const errors = this.events.filter((event) => !event.ok).length;

    return {
      total: this.events.length,
      errors,
      errorRate: this.events.length === 0 ? 0 : Math.round((errors / this.events.length) * 1000) / 10,
      averageDurationMs:
        durations.length === 0 ? null : Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length),
      byType,
      bySource,
      lastEventAt: this.events.at(-1)?.at ?? null,
      scope: 'processus serveur courant (non persistant)',
    };
  }

  list(limit = 20): UsageEvent[] {
    return this.events.slice(-Math.min(Math.max(limit, 1), this.limit)).reverse();
  }
}

export const usageStore = new UsageStore();
