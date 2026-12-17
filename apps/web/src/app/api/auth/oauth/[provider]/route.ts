import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const providerSchema = z.enum(['google', 'github']);
const originSchema = z.string().url().optional();

export async function POST(
  req: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider: rawProvider } = await params;
  const provider = providerSchema.safeParse(rawProvider);
  if (!provider.success) return NextResponse.json({ error: 'Fournisseur OAuth non supporté.' }, { status: 400 });

  const body = await req.json().catch(() => ({}));
  const origin = originSchema.safeParse(body.origin).success ? body.origin : process.env.NEXT_PUBLIC_APP_URL;
  if (!origin) return NextResponse.json({ error: 'NEXT_PUBLIC_APP_URL non configuré.' }, { status: 503 });

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: provider.data,
      options: { redirectTo: `${origin.replace(/\/$/, '')}/auth/callback` },
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, url: data.url });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Supabase non configuré.' }, { status: 503 });
  }
}
