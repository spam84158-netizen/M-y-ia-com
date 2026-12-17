import type { FeatureStatus } from '@aldetic/config';
import { Badge } from './badge';

const STATUS_DOT: Record<FeatureStatus, string> = {
  PLANIFIÉ: 'bg-[var(--text-2)]',
  DÉVELOPPÉ: 'bg-[var(--info)]',
  BRANCHÉ: 'bg-[var(--accent)]',
  OPÉRATIONNEL: 'bg-[var(--success)]',
  BLOQUÉ: 'bg-[var(--danger)]',
};

const TONE_MAP: Record<FeatureStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'> = {
  PLANIFIÉ: 'neutral',
  DÉVELOPPÉ: 'info',
  BRANCHÉ: 'accent',
  OPÉRATIONNEL: 'success',
  BLOQUÉ: 'danger',
};

export function StatusBadge({ status }: { status: FeatureStatus }) {
  return (
    <Badge tone={TONE_MAP[status]} aria-label={`Statut: ${status}`}>
      <span aria-hidden="true" className={`inline-block size-1.5 rounded-full ${STATUS_DOT[status]}`} />
      {status}
    </Badge>
  );
}
