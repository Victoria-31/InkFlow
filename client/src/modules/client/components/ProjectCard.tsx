import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { ClientProjectListItem } from '@inkflow/shared';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { STATUS_TONES } from '@/components/ui/status-tones';

export function ProjectCard({ project }: { project: ClientProjectListItem }) {
  const { t, i18n } = useTranslation();
  const requestedOn = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date(project.createdAt));

  return (
    <Link to={`/my-projects/${project.id}`} className="flex flex-col gap-2 rounded-lg border bg-card p-4 hover:border-input">
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-body font-semibold">
          {t('myProjects.cardTitle', { bodyArea: project.bodyArea, artist: project.artistName })}
        </span>
        <StatusBadge tone={STATUS_TONES[project.status]} label={t(`clientStatus.${project.status}`)} />
      </span>
      <span className="text-small text-muted-foreground">{t('myProjects.requestedOn', { date: requestedOn })}</span>
    </Link>
  );
}
