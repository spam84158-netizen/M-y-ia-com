import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { usageStore } from '@/lib/analytics/store';
import { knowledgeStore } from '@/lib/knowledge/store';

export const dynamic = 'force-dynamic';

const importSchema = z.object({
  name: z.string().min(1).max(200),
  mimeType: z.string().max(120),
  content: z.string().min(1).max(500_000),
});

export async function GET() {
  return NextResponse.json(knowledgeStore.snapshot());
}

export async function POST(request: NextRequest) {
  const started = Date.now();
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requête JSON invalide.' }, { status: 400 });
  }
  const parsed = importSchema.safeParse(payload);
  if (!parsed.success) {
    usageStore.record({ type: 'knowledge.import', source: 'web', ok: false, durationMs: Date.now() - started, detail: 'Document invalide' });
    return NextResponse.json({ error: 'Document invalide (nom, type MIME et contenu requis).' }, { status: 400 });
  }
  try {
    const document = knowledgeStore.import(parsed.data);
    usageStore.record({ type: 'knowledge.import', source: 'web', ok: true, durationMs: Date.now() - started, detail: document.name.slice(0, 200) });
    return NextResponse.json({ document, snapshot: knowledgeStore.snapshot() }, { status: 201 });
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Import impossible.';
    usageStore.record({ type: 'knowledge.import', source: 'web', ok: false, durationMs: Date.now() - started, detail: reason.slice(0, 200) });
    return NextResponse.json({ error: reason }, { status: 400 });
  }
}
