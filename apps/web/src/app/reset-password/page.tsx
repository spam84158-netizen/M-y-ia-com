'use client';

import * as React from 'react';
import { AlertCircle, KeyRound, MailCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Input } from '@aldetic/ui';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { supabaseConfigured } from '@/lib/supabase/env';

type Phase = 'request' | 'sent';

export default function ResetPasswordPage() {
  const [configured] = React.useState(() => supabaseConfigured());
  const [email, setEmail] = React.useState('');
  const [phase, setPhase] = React.useState<Phase>('request');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function requestReset() {
    const value = email.trim();
    if (!value || busy || !configured) return;
    setBusy(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(value, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setPhase('sent');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Envoi impossible.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6 px-4 py-10 md:px-6">
        <div>
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Compte</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Réinitialiser le mot de passe</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">Un lien de réinitialisation est envoyé par Supabase Auth à l’adresse e-mail du compte.</p>
        </div>

        {!configured ? (
          <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5 text-[13px] leading-6 text-[var(--text-1)]">
            <AlertCircle size={16} className="mt-1 shrink-0 text-[var(--warning)]" />
            <div>Supabase n’est pas configuré. La réinitialisation est BLOQUÉE ; voir <code className="font-[family-name:var(--font-geist-mono)] text-[12px]">docs/AUTH.md</code>.</div>
          </div>
        ) : phase === 'sent' ? (
          <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5 text-[13px] leading-6 text-[var(--text-1)]">
            <MailCheck size={16} className="mt-1 shrink-0 text-[var(--success)]" />
            <div>Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé. Ouvrez-le sur cet appareil, puis définissez un nouveau mot de passe depuis la page Compte.</div>
          </div>
        ) : (
          <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <label htmlFor="reset-email" className="mb-2 block text-[13px] font-medium text-[var(--text-0)]">Adresse e-mail</label>
            <Input id="reset-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" disabled={busy} />
            {error && <p className="mt-3 text-[13px] text-[var(--danger)]">{error}</p>}
            <div className="mt-4 flex justify-end">
              <Button variant="primary" onClick={() => void requestReset()} disabled={!email.trim() || busy}>
                <KeyRound size={14} />Envoyer le lien
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
