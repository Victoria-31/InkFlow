import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { ArtistProjectListItem } from '@inkflow/shared';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatBudget, formatShortDate } from '@/utils/format';
import { cn } from '@/utils/cn';
import { STATUS_TONES, TONE_CLASSES } from '@/components/ui/status-tones';
import { columnOf } from '../project-board';

export function ProjectCard({ project }: { project: ArtistProjectListItem }) {
  const { t, i18n } = useTranslation();
  const descriptionId = useId();
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);

  useLayoutEffect(() => {
    const description = descriptionRef.current;
    if (!description) return;
    const observer = new ResizeObserver(() => setIsTruncated(description.scrollHeight > description.clientHeight));
    observer.observe(description);
    return () => observer.disconnect();
  }, []);

  const isReady = columnOf(project) === 'ready';
  const tone = isReady ? 'received' : STATUS_TONES[project.status];
  const statusLabel = isReady ? t('board.columns.ready') : t(`artistStatus.${project.status}`);
  const target = project.status === 'REQUEST' ? `/artist/requests/${project.id}` : `/artist/projects/${project.id}`;
  const details = [project.bodyArea, ...project.styles.map((style) => style.name), formatBudget(t, i18n.language, project)];
  const requestedOn = formatShortDate(i18n.language, project.createdAt);

  return (
    <article
      className={cn(
        'relative flex h-full flex-col items-start gap-3 rounded-xl border-l-3 bg-card p-3 has-[a:hover]:bg-muted',
        TONE_CLASSES[tone].accent,
      )}
    >
      <StatusBadge tone={tone} label={statusLabel} />
      <h3 className="text-body font-semibold wrap-anywhere">
        <Link
          to={target}
          className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring"
        >
          {project.firstName} {project.lastName}
        </Link>
      </h3>
      <p
        id={descriptionId}
        ref={descriptionRef}
        className={cn('text-body wrap-anywhere text-muted-foreground', !isExpanded && 'line-clamp-2')}
      >
        {project.description}
      </p>
      {(isExpanded || isTruncated) && (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={descriptionId}
          onClick={() => setIsExpanded(!isExpanded)}
          className="relative z-10 min-h-6 rounded-sm text-small font-medium text-primary-light underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
        >
          {isExpanded ? t('board.showLess') : t('board.showMore')}
        </button>
      )}
      <p className="text-small wrap-anywhere text-muted-foreground">{details.join(', ')}</p>
      <time dateTime={project.createdAt} className="mt-auto w-full border-t pt-3 text-small text-muted-foreground">
        {t('board.requestedOn', { date: requestedOn })}
      </time>
    </article>
  );
}
