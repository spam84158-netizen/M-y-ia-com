import { NextResponse } from 'next/server';
import { usageStore } from '@/lib/analytics/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  usageStore.record({ type: 'analytics.view', source: 'web', ok: true, detail: 'Consultation du tableau de bord' });
  return NextResponse.json({ ...usageStore.summary(), events: usageStore.list(20) });
}
