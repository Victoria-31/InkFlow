import { useTranslation } from 'react-i18next';
import type { ProjectStatus } from '@inkflow/shared';
import { cn } from 'cn';

const STATUS_TONES: Partial<Record<ProjectStatus, string>> = {
  REQUEST: 'text-muted-foreground',
  CANCELLED: 'border-destructive/40 text-destructive',
  COMPLETED: 'text-muted-foreground',
  ARCHIVED: 'text-muted-foreground',
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const { t } = useTranslation();
  const tone = STATUS_TONES[status] ?? 'border-primary-light/40 text-primary-light';

  return (
    <span className={cn('rounded-full border px-3 py-1 text-small whitespace-nowrap', tone)}>{t(`clientStatus.${status}`)}</span>
  );
}
