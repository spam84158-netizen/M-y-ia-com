import { z } from 'zod';

export const LEDGER_ENTRY_TYPES = ['grant', 'purchase', 'hold', 'capture', 'release', 'refund'] as const;

export const ledgerEntrySchema = z.object({
  /** Identifiant idempotent fourni par l'appelant (UUID recommandé). */
  id: z.string().min(1),
  type: z.enum(LEDGER_ENTRY_TYPES),
  /** Montant entier FCFA/unités de crédit, strictement positif. */
  amount: z.number().int().positive(),
  reference: z.string().min(1).optional(),
});

export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;

export interface LedgerState {
  available: number;
  held: number;
  /** Identifiants déjà appliqués : garantit l'idempotence. */
  appliedIds: readonly string[];
}

export type LedgerResult =
  | { ok: true; state: LedgerState }
  | { ok: false; reason: string };

export const EMPTY_LEDGER: LedgerState = { available: 0, held: 0, appliedIds: [] };

/**
 * Réduction pure d'un registre append-only. Aucune écriture, aucun état global.
 * `refund` retire des crédits précédemment accordés (annulation d'achat).
 */
export function applyLedgerEntry(state: LedgerState, input: unknown): LedgerResult {
  const parsed = ledgerEntrySchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'Entrée de registre invalide.' };

  const entry = parsed.data;
  if (state.appliedIds.includes(entry.id)) {
    return { ok: false, reason: 'Entrée déjà appliquée (idempotence).' };
  }

  let available = state.available;
  let held = state.held;

  switch (entry.type) {
    case 'grant':
    case 'purchase':
      available += entry.amount;
      break;
    case 'hold':
      if (available < entry.amount) return { ok: false, reason: 'Solde disponible insuffisant pour le hold.' };
      available -= entry.amount;
      held += entry.amount;
      break;
    case 'capture':
      if (held < entry.amount) return { ok: false, reason: 'Montant bloqué insuffisant pour la capture.' };
      held -= entry.amount;
      break;
    case 'release':
      if (held < entry.amount) return { ok: false, reason: 'Montant bloqué insuffisant pour le release.' };
      held -= entry.amount;
      available += entry.amount;
      break;
    case 'refund':
      if (available < entry.amount) return { ok: false, reason: 'Solde disponible insuffisant pour le remboursement.' };
      available -= entry.amount;
      break;
  }

  return {
    ok: true,
    state: { available, held, appliedIds: [...state.appliedIds, entry.id] },
  };
}

export function applyLedger(entries: readonly unknown[], initial: LedgerState = EMPTY_LEDGER): LedgerResult {
  return entries.reduce<LedgerResult>(
    (result, entry) => (result.ok ? applyLedgerEntry(result.state, entry) : result),
    { ok: true, state: initial },
  );
}
