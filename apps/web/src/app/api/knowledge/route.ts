import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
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
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requête JSON invalide.' }, { status: 400 });
  }
  const parsed = importSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Document invalide (nom, type MIME et contenu requis).' }, { status: 400 });
  }
  try {
    const document = knowledgeStore.import(parsed.data);
    return NextResponse.json({ document, snapshot: knowledgeStore.snapshot() }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Import impossible.' },
      { status: 400 },
    );
  }
}
