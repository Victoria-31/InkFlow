import { cn } from '@/utils/cn';
import { TONE_CLASSES, type StatusTone } from '@/components/ui/status-tones';

type StatusBadgeProps = {
  tone: StatusTone;
  label: string;
};

export function StatusBadge({ tone, label }: StatusBadgeProps) {
  const classes = TONE_CLASSES[tone];

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-2 rounded-full border bg-background px-2 py-1 text-small font-medium',
        classes.border,
      )}
    >
      <span aria-hidden="true" className={cn('size-1 shrink-0 rounded-full', classes.dot)} />
      {label}
    </span>
  );
}
