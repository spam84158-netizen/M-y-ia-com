import { NextResponse } from 'next/server';
import { getMediaCapabilities } from '@/lib/media/providers';

export const dynamic = 'force-dynamic';

// Stateless: aucun secret, aucun appel réseau, uniquement des booléens/motifs.
export async function GET() {
  return NextResponse.json({ capabilities: getMediaCapabilities() });
}
