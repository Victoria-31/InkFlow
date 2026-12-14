import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Mail } from 'lucide-react';
import { MessageThread } from '@/components/ui/MessageThread';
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
    const requestedOn = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(new Date(project.createdAt));
    const budget = formatBudget(t, i18n.language, project);
    const slots = project.availability.map((slot) => formatSlot(t, slot));
    if (project.flexibleSchedule) slots.push(t('common.flexibleSchedule'));

    content = (
      <article aria-labelledby="project-name" className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 id="project-name" ref={headingRef} tabIndex={-1} className="page-title outline-none">
            {project.firstName} {project.lastName}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <StatusBadge status={project.status} label={t(`artistStatus.${project.status}`)} />
            <span className="text-small text-muted-foreground">
              {t('projectSheet.reference', { id: String(project.id).padStart(3, '0') })} · {requestedOn}
            </span>
          </div>
          <a
            href={`mailto:${project.email}`}
            className="flex items-center gap-2 self-start text-body text-muted-foreground underline-offset-4 hover:underline"
          >
            <Mail className="size-4" aria-hidden="true" />
            {project.email}
          </a>
        </header>

        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:grid-rows-[auto_1fr] lg:items-start">
          <section aria-label={t('projectSheet.summary')} className="rounded-lg border bg-card lg:col-start-3">
            <dl className="grid grid-cols-3 gap-4 p-4 text-body">
              <div className="flex flex-col gap-1">
                <dt className="text-small text-muted-foreground">{t('requests.bodyArea')}</dt>
                <dd>{project.bodyArea}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-small text-muted-foreground">{t('requests.size')}</dt>
                <dd>{project.size}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-small text-muted-foreground">{t('requests.budget')}</dt>
                <dd>{budget}</dd>
              </div>
            </dl>
            <details open={isLargeScreen} className="group border-t">
              <summary className="cursor-pointer list-none px-4 py-3 text-small text-primary-light [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">{t('projectSheet.showDetails')} ▾</span>
                <span className="hidden group-open:inline">{t('projectSheet.hideDetails')} ▴</span>
              </summary>
              <dl className="grid gap-x-6 gap-y-4 px-4 pb-4 text-body sm:grid-cols-2">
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
          </section>
          <div className="lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <MessageThread space="artist" projectId={project.id} />
          </div>
          <InternalNoteEditor key={project.id} projectId={project.id} note={project.internalNote} />
        </div>
      </article>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-8">
      {backLink}
      {content}
    </main>
  );
}
