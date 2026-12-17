import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { knowledgeStore } from '@/lib/knowledge/store';

export const dynamic = 'force-dynamic';

const deleteSchema = z.object({ id: z.string().min(1).max(80) });

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requête JSON invalide.' }, { status: 400 });
  }
  const parsed = deleteSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  return NextResponse.json({ removed: knowledgeStore.remove(parsed.data.id), snapshot: knowledgeStore.snapshot() });
}
