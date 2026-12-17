import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { usageStore } from '@/lib/analytics/store';
import { knowledgeStore } from '@/lib/knowledge/store';

export const dynamic = 'force-dynamic';

const querySchema = z.object({ query: z.string().min(1).max(2000) });

export async function POST(request: NextRequest) {
  const started = Date.now();
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requête JSON invalide.' }, { status: 400 });
  }
  const parsed = querySchema.safeParse(payload);
  if (!parsed.success) {
    usageStore.record({ type: 'knowledge.query', source: 'web', ok: false, durationMs: Date.now() - started, detail: 'Question invalide' });
    return NextResponse.json({ error: 'Question invalide.' }, { status: 400 });
  }
  try {
    const answer = knowledgeStore.query(parsed.data.query);
    usageStore.record({ type: 'knowledge.query', source: 'web', ok: answer.sources.length > 0, durationMs: Date.now() - started, detail: `${answer.sources.length} source(s)` });
    return NextResponse.json(answer);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Recherche impossible.';
    usageStore.record({ type: 'knowledge.query', source: 'web', ok: false, durationMs: Date.now() - started, detail: reason.slice(0, 200) });
    return NextResponse.json({ error: reason }, { status: 400 });
  }
}
