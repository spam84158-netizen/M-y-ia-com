import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const patchSchema = z
  .object({
    email: z.string().email().optional(),
    password: z.string().min(8).max(128).optional(),
  })
  .refine((value) => Boolean(value.email || value.password), {
    message: 'Au moins un champ est requis.',
  });

function notConfigured() {
  return NextResponse.json(
    { configured: false, user: null, reason: 'Supabase non configuré (docs/AUTH.md).' },
    { status: 503 },
  );
}

export async function GET() {
  if (!supabaseConfigured()) return notConfigured();

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    const user = data.user;
    if (error || !user) {
      return NextResponse.json(
        { configured: true, user: null, reason: error?.message ?? 'Aucune session active.' },
        { status: 401 },
      );
    }

    const provider = user.app_metadata?.provider;
    return NextResponse.json({
      configured: true,
      user: {
        id: user.id,
        email: user.email ?? null,
        provider: typeof provider === 'string' ? provider : null,
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { configured: true, user: null, reason: error instanceof Error ? error.message : 'Erreur serveur.' },
      { status: 503 },
    );
  }
}

export async function PATCH(req: Request) {
  if (!supabaseConfigured()) return notConfigured();

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Données invalides (e-mail valide ou mot de passe 8 à 128 caractères).' }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return NextResponse.json({ error: 'Session requise.' }, { status: 401 });
    }

    const update: { email?: string; password?: string } = {};
    if (parsed.data.email) update.email = parsed.data.email;
    if (parsed.data.password) update.password = parsed.data.password;

    const { data: updated, error: updateError } = await supabase.auth.updateUser(update);
    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.user.id,
        email: updated.user.email ?? null,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Supabase non configuré.' },
      { status: 503 },
    );
  }
}
