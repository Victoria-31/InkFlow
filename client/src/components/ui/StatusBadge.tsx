import type { ProjectStatus } from '@inkflow/shared';
import { cn } from '@/lib/cn';

const STATUS_TONES: Partial<Record<ProjectStatus, string>> = {
  REQUEST: 'text-muted-foreground',
  CANCELLED: 'border-destructive/40 text-destructive',
  COMPLETED: 'text-muted-foreground',
  ARCHIVED: 'text-muted-foreground',
};

export function StatusBadge({ status, label }: { status: ProjectStatus; label: string }) {
  const tone = STATUS_TONES[status] ?? 'border-primary-light/40 text-primary-light';

  return <span className={cn('rounded-full border px-3 py-1 text-small whitespace-nowrap', tone)}>{label}</span>;
}
