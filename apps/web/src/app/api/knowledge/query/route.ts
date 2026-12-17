import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { knowledgeStore } from '@/lib/knowledge/store';

export const dynamic = 'force-dynamic';

const querySchema = z.object({ query: z.string().min(1).max(2000) });

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requête JSON invalide.' }, { status: 400 });
  }
  const parsed = querySchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: 'Question invalide.' }, { status: 400 });
  try {
    return NextResponse.json(knowledgeStore.query(parsed.data.query));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Recherche impossible.' }, { status: 400 });
  }
}
