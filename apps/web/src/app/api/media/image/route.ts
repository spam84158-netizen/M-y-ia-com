import { NextResponse, type NextRequest } from 'next/server';
import { moderateInput } from '@aldetic/ai';
import { usageStore } from '@/lib/analytics/store';
import { imageRequestSchema, prepareImageRequest } from '@/lib/media/adapters';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const started = Date.now();
  let provider = 'inconnu';
  const record = (ok: boolean, detail: string) => {
    usageStore.record({
      type: 'media.generate',
      source: provider,
      ok,
      durationMs: Date.now() - started,
      detail: detail.slice(0, 200),
    });
  };
  const fail = (status: number, reason: string) => {
    record(false, reason);
    return NextResponse.json({ error: reason }, { status });
  };

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return fail(400, 'Requête JSON invalide.');
  }

  const parsed = imageRequestSchema.safeParse(payload);
  if (!parsed.success) return fail(400, 'Paramètres invalides (prompt 3–2000 caractères, taille 256/512/1024).');
  provider = parsed.data.provider;

  const moderation = moderateInput(parsed.data.prompt, 'standard');
  if (!moderation.allowed) return fail(400, moderation.reason ?? 'Prompt refusé par la modération.');

  const prepared = prepareImageRequest(parsed.data);
  if (!prepared) return fail(503, 'BLOQUÉ : aucune clé serveur disponible pour ce fournisseur.');

  try {
    const upstream = await fetch(prepared.url, {
      method: prepared.method,
      headers: prepared.headers,
      body: prepared.body,
      signal: AbortSignal.timeout(60_000),
      cache: 'no-store',
    });
    const text = await upstream.text();
    if (!upstream.ok) return fail(502, `Fournisseur indisponible (${upstream.status}).`);

    const data = JSON.parse(text) as {
      data?: Array<{ b64_json?: string; url?: string; revised_prompt?: string }>;
      images?: Array<{ image?: string }>;
    };
    const images = (data.data ?? []).map((item) => item.b64_json ?? item.url ?? '').filter(Boolean);
    const hfImages = (data.images ?? []).map((item) => item.image ?? '').filter(Boolean);
    const result = images.length > 0 ? images : hfImages;
    if (result.length === 0) return fail(502, 'Réponse fournisseur sans image exploitable.');

    record(true, 'image générée par le fournisseur');
    return NextResponse.json({ provider, images: result });
  } catch {
    return fail(502, 'Échec de la requête fournisseur (réseau ou timeout).');
  }
}
