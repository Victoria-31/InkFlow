import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { ProjectStatus } from '@inkflow/shared';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useArtistProjects } from '../hooks/useArtistProjects';

const INACTIVE_STATUSES: ProjectStatus[] = ['REQUEST', 'COMPLETED', 'ARCHIVED', 'CANCELLED'];

export function ActiveProjects() {
  const { t } = useTranslation();
  const { data: projects, isPending, isError } = useArtistProjects();

  if (isPending) {
    return <p role="status">{t('common.loading')}</p>;
  }
  if (isError) {
    return <p role="alert">{t('common.genericError')}</p>;
  }

  const activeProjects = projects.filter((project) => !INACTIVE_STATUSES.includes(project.status));

  return (
    <section aria-labelledby="active-projects" className="flex flex-col gap-3">
      <h2 id="active-projects" className="text-body font-semibold">
        {t('dashboard.activeProjects', { count: activeProjects.length })}
      </h2>
      {activeProjects.length === 0 ? (
        <p className="text-body text-muted-foreground">{t('dashboard.noActiveProject')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {activeProjects.map((project) => (
            <li key={project.id}>
              <Link
                to={`/artist/projects/${project.id}`}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border bg-card p-4 hover:border-input"
              >
                <span className="text-body font-semibold">
                  {project.firstName} {project.lastName}
                </span>
                <span className="flex items-center gap-4">
                  <span className="text-body text-muted-foreground">{project.bodyArea}</span>
                  <StatusBadge status={project.status} label={t(`artistStatus.${project.status}`)} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
