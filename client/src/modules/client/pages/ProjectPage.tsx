import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useNewScreen } from '@/hooks/useNewScreen';
import { getProblem } from '@/request/http';
import { MessageThread } from '@/components/ui/MessageThread';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { STATUS_TONES } from '@/components/ui/status-tones';
import { useClientProject } from '../hooks/useClientProject';

export function ProjectPage() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const { data: project, isPending, error } = useClientProject(Number(id));
  const headingRef = useNewScreen<HTMLHeadingElement>({ active: project !== undefined });

  const backLink = (
    <Link to="/my-projects" className="text-body font-semibold text-primary-light underline-offset-4 hover:underline">
      ‹ {t('myProjects.title')}
    </Link>
  );

  let content;
  if (isPending) {
    content = <p role="status">{t('common.loading')}</p>;
  } else if (error) {
    const status = getProblem(error)?.status;
    const message = status === 404 || status === 400 ? t('myProjects.notFound') : t('common.genericError');
    content = (
      <p role="alert" className="text-body">
        {message}
      </p>
    );
  } else {
    const requestedOn = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date(project.createdAt));
    content = (
      <article aria-labelledby="project-title" className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="eyebrow">{t('myProjects.withArtist', { artist: project.artistName })}</p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 id="project-title" ref={headingRef} tabIndex={-1} className="page-title outline-none">
              {project.bodyArea}
            </h1>
            <StatusBadge tone={STATUS_TONES[project.status]} label={t(`clientStatus.${project.status}`)} />
          </div>
          <p className="text-small text-muted-foreground">{t('myProjects.requestedOn', { date: requestedOn })}</p>
        </header>
        <dl className="flex flex-col gap-4 rounded-xl border bg-card p-6 text-body">
          <div className="flex flex-col gap-1">
            <dt className="text-small text-muted-foreground">{t('requests.size')}</dt>
            <dd className="font-medium">{project.size}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-small text-muted-foreground">{t('myProjects.description')}</dt>
            <dd className="whitespace-pre-line">{project.description}</dd>
          </div>
        </dl>
        <MessageThread space="client" projectId={project.id} />
      </article>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-16">
      {backLink}
      {content}
    </main>
  );
}
