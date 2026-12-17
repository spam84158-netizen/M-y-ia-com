import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { listModelsWithStatus } from '@aldetic/ai';
import { evaluateAdminAccess } from '@/lib/admin/access';
import { usageStore } from '@/lib/analytics/store';
import { supabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/service';

export const dynamic = 'force-dynamic';

const pageSchema = z.object({
  page: z.coerce.number().int().min(1).max(100).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(request: NextRequest) {
  const started = Date.now();
  const record = (ok: boolean, detail: string) => {
    usageStore.record({ type: 'admin.view', source: 'supabase', ok, durationMs: Date.now() - started, detail: detail.slice(0, 200) });
  };

  if (!supabaseConfigured()) {
    record(false, 'Supabase non configuré');
    return NextResponse.json({ configured: false, allowed: false, reason: 'Supabase non configuré (URL et clé anon requises).' });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      record(false, 'Session absente');
      return NextResponse.json({ configured: true, allowed: false, reason: 'Aucune session Supabase active.' });
    }

    const { data: isAdmin, error: rpcError } = await supabase.rpc('is_admin');
    if (rpcError) {
      record(false, rpcError.message);
      return NextResponse.json({ configured: true, allowed: false, reason: `public.is_admin() inaccessible : ${rpcError.message}` });
    }

    const access = evaluateAdminAccess({ env: process.env, isAdmin: isAdmin === true });
    if (!access.allowed) {
      record(false, access.reason);
      return NextResponse.json({ configured: true, allowed: false, reason: access.reason });
    }

    const params = pageSchema.safeParse({
      page: request.nextUrl.searchParams.get('page') ?? 1,
      perPage: request.nextUrl.searchParams.get('perPage') ?? 20,
    });
    if (!params.success) {
      record(false, 'Pagination invalide');
      return NextResponse.json({ configured: true, allowed: true, reason: access.reason, error: 'Pagination invalide.' }, { status: 400 });
    }

    let users: Array<{ id: string; email: string | null; createdAt: string | null; lastSignInAt: string | null }> = [];
    let usersReason: string | null = null;
    try {
      const admin = createSupabaseServiceClient();
      const { data, error } = await admin.auth.admin.listUsers({
        page: params.data.page,
        perPage: params.data.perPage,
      });
      if (error) throw new Error(error.message);
      users = data.users.map((user) => ({
        id: user.id,
        email: user.email ?? null,
        createdAt: user.created_at ?? null,
        lastSignInAt: user.last_sign_in_at ?? null,
      }));
    } catch (error) {
      usersReason = error instanceof Error ? error.message : 'Liste des utilisateurs indisponible.';
    }

    const models = listModelsWithStatus().map((model) => ({
      id: model.id,
      provider: model.provider,
      label: model.label,
      status: model.status,
    }));

    record(true, 'Accès admin vérifié');
    return NextResponse.json({
      configured: true,
      allowed: true,
      reason: access.reason,
      session: { id: authData.user.id, email: authData.user.email ?? null },
      users,
      usersReason,
      models,
      blocked: [
        { name: 'Modération', reason: 'Aucune table de journal ni RPC de modération fournie.' },
        { name: 'Rôles et plans', reason: 'Aucune table de rôles/plans exposée au service role.' },
        { name: 'Audit', reason: 'La table audit_log n’est pas migrée.' },
      ],
    });
  } catch (error) {
    record(false, error instanceof Error ? error.message : 'Erreur inconnue');
    return NextResponse.json({ configured: true, allowed: false, reason: error instanceof Error ? error.message : 'Erreur inconnue.' });
  }
}
