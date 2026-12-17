import { NextResponse } from 'next/server';
import { supabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function GET() {
  if (!supabaseConfigured()) {
    return NextResponse.json({ configured: false, user: null, reason: 'Supabase non configuré.' });
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) return NextResponse.json({ configured: true, user: null, error: error.message });
    const user = data.user;
    return NextResponse.json({
      configured: true,
      user: user ? { id: user.id, email: user.email ?? null, provider: user.app_metadata?.provider ?? null } : null,
    });
  } catch (e) {
    return NextResponse.json({ configured: false, user: null, error: e instanceof Error ? e.message : 'Erreur.' }, { status: 503 });
  }
}
