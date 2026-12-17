import { NextResponse } from 'next/server';
import { supabaseConfigured } from '@/lib/supabase/env';

export const runtime = 'nodejs';

export async function GET() {
  const configured = supabaseConfigured();
  return NextResponse.json({
    ok: true,
    supabase: configured ? 'connected' : 'unconfigured',
    providers: configured
      ? [
          { id: 'password', name: 'E-mail + mot de passe', status: 'configured' },
          { id: 'google', name: 'Google', status: 'configured' },
          { id: 'github', name: 'GitHub', status: 'configured' },
        ]
      : [],
    reason: configured
      ? null
      : 'NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY absents. Activer les providers Google/GitHub dans Supabase Auth.',
  });
}
