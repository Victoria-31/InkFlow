import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatBudget, formatSlot } from '@/format';
import { useNewScreen } from '@/hooks/useNewScreen';
import { getProblem } from '@/request/http';
import { InternalNoteEditor } from '../components/InternalNoteEditor';
import { StyleTags } from '../components/StyleTags';
import { useArtistProject } from '../hooks/useArtistProject';

export function ProjectSheetPage() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const { data: project, isPending, error } = useArtistProject(Number(id));
  const headingRef = useNewScreen<HTMLHeadingElement>({ active: project !== undefined });
  const isLargeScreen = window.matchMedia('(width >= 64rem)').matches;

  const backLink = (
    <Link to="/artist" className="text-body font-semibold text-primary-light underline-offset-4 hover:underline">
      ‹ {t('artistNav.dashboard')}
    </Link>
  );

  let content;
  if (isPending) {
    content = <p role="status">{t('common.loading')}</p>;
  } else if (error) {
    const status = getProblem(error)?.status;
    const message = status === 404 || status === 400 ? t('projectSheet.notFound') : t('common.genericError');
    content = (
      <p role="alert" className="text-body">
        {message}
      </p>
    );
  } else {
    const requestedOn = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date(project.createdAt));
    const budget = formatBudget(t, i18n.language, project);
    const slots = project.availability.map((slot) => formatSlot(t, slot));
    if (project.flexibleSchedule) slots.push(t('common.flexibleSchedule'));

    content = (
      <article aria-labelledby="project-name" className="flex flex-col gap-4">
        <header className="flex flex-col gap-2">
          <p className="eyebrow">{t('requests.reference', { id: String(project.id).padStart(3, '0'), date: requestedOn })}</p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 id="project-name" ref={headingRef} tabIndex={-1} className="page-title outline-none">
              {project.firstName} {project.lastName}
            </h1>
            <StatusBadge status={project.status} label={t(`artistStatus.${project.status}`)} />
          </div>
          <a href={`mailto:${project.email}`} className="text-body text-primary-light underline-offset-4 hover:underline">
            {project.email}
          </a>
        </header>

        <details open={isLargeScreen} className="group rounded-lg border bg-card">
          <summary className="flex cursor-pointer items-center justify-between gap-4 p-4 text-body">
            <span>{[project.bodyArea, project.size, budget].join(' · ')}</span>
            <span className="text-small text-primary-light">
              <span className="group-open:hidden">{t('projectSheet.showDetails')}</span>
              <span className="hidden group-open:inline">{t('projectSheet.hideDetails')}</span>
            </span>
          </summary>
          <dl className="grid gap-x-6 gap-y-4 border-t p-4 text-body sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <dt className="text-small text-muted-foreground">{t('requests.styles')}</dt>
              <dd>{project.styles.length > 0 ? <StyleTags styles={project.styles} /> : t('common.notSpecified')}</dd>
            </div>
            <div className="flex flex-col gap-2">
              <dt className="text-small text-muted-foreground">{t('requests.availability')}</dt>
              <dd>{slots.join(', ')}</dd>
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <dt className="text-small text-muted-foreground">{t('requests.description')}</dt>
              <dd className="whitespace-pre-line">{project.description}</dd>
            </div>
          </dl>
        </details>

        <InternalNoteEditor key={project.id} projectId={project.id} note={project.internalNote} />
      </article>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-8">
      {backLink}
      {content}
    </main>
  );
}
