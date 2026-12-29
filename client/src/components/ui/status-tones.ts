import type { ProjectStatus } from '@inkflow/shared';

export type StatusTone = 'received' | 'waiting' | 'active' | 'urgent' | 'neutral';

export const STATUS_TONES: Record<ProjectStatus, StatusTone> = {
  REQUEST: 'received',
  FRAMING: 'active',
  QUOTE_SENT: 'waiting',
  QUOTE_ACCEPTED: 'waiting',
  AWAITING_DEPOSIT: 'waiting',
  CREATION: 'active',
  SESSION_DONE: 'neutral',
  COMPLETED: 'received',
  ARCHIVED: 'neutral',
  CANCELLED: 'urgent',
};

export const TONE_CLASSES: Record<StatusTone, { border: string; accent: string; dot: string }> = {
  received: { border: 'border-success', accent: 'border-l-success', dot: 'bg-success' },
  waiting: { border: 'border-warning', accent: 'border-l-warning', dot: 'bg-warning' },
  active: { border: 'border-primary-light', accent: 'border-l-primary-light', dot: 'bg-primary-light' },
  urgent: { border: 'border-destructive', accent: 'border-l-destructive', dot: 'bg-destructive' },
  neutral: { border: 'border-muted-foreground', accent: 'border-l-muted-foreground', dot: 'bg-muted-foreground' },
};
