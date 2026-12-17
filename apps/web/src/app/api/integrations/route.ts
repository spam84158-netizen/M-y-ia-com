import { NextResponse } from 'next/server';
import { getIntegrationStatus } from '@/lib/integrations';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json({
    ok: true,
    integrations: getIntegrationStatus(),
    note: 'Seuls des booléens de présence sont exposés. Aucune valeur de secret n’est renvoyée.',
  });
}
