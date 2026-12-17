import type { FeatureStatus } from '@aldetic/config';
import { Badge } from './badge';

const STATUS_TONE: Record<FeatureStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
  PLANIFIÉ: 'neutral',
  DÉVELOPPÉ: 'info' as 'neutral',
  BRANCHÉ: 'accent',
  OPÉRATIONNEL: 'success',
  BLOQUÉ: 'danger',
};

const STATUS_DOT: Record<FeatureStatus, string> = {
  PLANIFIÉ: 'bg-[var(--text-2)]',
  DÉVELOPPÉ: 'bg-[var(--info)]',
  BRANCHÉ: 'bg-[var(--accent)]',
  OPÉRATIONNEL: 'bg-[var(--success)]',
  BLOQUÉ: 'bg-[var(--danger)]',
};

export function StatusBadge({ status }: { status: FeatureStatus }) {
  // Map DÉVELOPPÉ to info tone via Badge tone palette
  const toneMap: Record<FeatureStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'> = {
    PLANIFIÉ: 'neutral',
    DÉVELOPPÉ: 'info',
    BRANCHÉ: 'accent',
    OPÉRATIONNEL: 'success',
    BLOQUÉ: 'danger',
  };
  return (
    <Badge tone={toneMap[status]} aria-label={`Statut: ${status}`}>
      <span aria-hidden="true" className={`inline-block size-1.5 rounded-full ${STATUS_DOT[status]}`} />
      {status}
    </Badge>
  );
}
