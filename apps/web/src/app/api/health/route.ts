import { NextResponse } from 'next/server';
import { PROVIDERS, providerStatus } from '@aldetic/ai';

export const runtime = 'nodejs';

export async function GET() {
  const providers = PROVIDERS.map((p) => ({ id: p.id, name: p.name, envVar: p.envVar, ...providerStatus(p.id, process.env) }));
  const connected = providers.filter((p) => p.status === 'connected').length;
  return NextResponse.json({
    ok: true,
    service: 'aldetic-web',
    time: new Date().toISOString(),
    providers: { connected, total: providers.length, items: providers },
    notes: [
      connected === 0
        ? 'Aucun fournisseur IA connecté. Configurez une clé API côté serveur.'
        : `${connected} fournisseur(s) configuré(s).`,
    ],
  });
}
