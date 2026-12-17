import { NextResponse } from 'next/server';
import { listModelsWithStatus, PROVIDERS, providerStatus } from '@aldetic/ai';

export const runtime = 'nodejs';

export async function GET() {
  const models = listModelsWithStatus(process.env);
  const providers = PROVIDERS.map((p) => ({
    id: p.id,
    name: p.name,
    envVar: p.envVar,
    ...providerStatus(p.id, process.env),
  }));

  return NextResponse.json({
    ok: true,
    providers,
    models,
    meta: {
      generatedAt: new Date().toISOString(),
      note: 'Statut basé sur la présence des variables d’environnement. Aucun appel fournisseur effectué.',
    },
  });
}
