import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Mail } from 'lucide-react';
import { MessageThread } from '@/components/ui/MessageThread';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { STATUS_TONES } from '@/components/ui/status-tones';
import { formatBudget, formatSlot } from '@/utils/format';
import { useNewScreen } from '@/hooks/useNewScreen';
import { getProblem } from '@/request/http';
import { InternalNoteEditor } from '../components/InternalNoteEditor';
import { PendingInvite } from '../components/PendingInvite';
import { ReferenceGallery } from '../components/ReferenceGallery';
import { useArtistProject } from '../hooks/useArtistProject';

export function ProjectSheetPage() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const { data: project, isPending, error } = useArtistProject(Number(id));
  const headingRef = useNewScreen<HTMLHeadingElement>({ active: project !== undefined });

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
    const styles = project.styles.map((style) => style.name).join(', ');
    const summary = [
      { label: t('requests.bodyArea'), value: project.bodyArea },
      { label: t('requests.size'), value: project.size },
      { label: t('requests.budget'), value: formatBudget(t, i18n.language, project) },
      { label: t('requests.styles'), value: styles || t('common.notSpecified') },
    ];
    const slots = project.availability.map((slot) => formatSlot(t, slot));
    if (project.flexibleSchedule) slots.push(t('common.flexibleSchedule'));

    const inviteNotice = project.hasPendingInvite && (
      <PendingInvite projectId={project.id} name={project.firstName} email={project.email} />
    );

    content = (
      <article aria-labelledby="project-name" className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 id="project-name" ref={headingRef} tabIndex={-1} className="page-title outline-none">
            {project.firstName} {project.lastName}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <StatusBadge tone={STATUS_TONES[project.status]} label={t(`artistStatus.${project.status}`)} />
            <span className="text-small text-muted-foreground">
              {t('projectSheet.reference', { id: String(project.id).padStart(3, '0') })} · {requestedOn}
            </span>
            <a
              href={`mailto:${project.email}`}
              className="flex items-center gap-1 text-small text-muted-foreground underline-offset-4 hover:underline"
            >
              <Mail className="size-4" aria-hidden="true" />
              {project.email}
            </a>
          </div>
        </header>

        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:grid-rows-[auto_1fr] lg:items-start">
          <section aria-labelledby="project-summary" className="rounded-lg border bg-card lg:col-start-3">
            <h2 id="project-summary" className="px-4 pt-4 text-body font-semibold">
              {t('projectSheet.summary')}
            </h2>
            <dl className="flex flex-col gap-2 p-4 text-body">
              {summary.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
            <details className="group border-t">
              <summary className="cursor-pointer list-none px-4 py-3 text-small text-primary-light [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">{t('projectSheet.showDetails')} ▾</span>
                <span className="hidden group-open:inline">{t('projectSheet.hideDetails')} ▴</span>
              </summary>
              <dl className="flex flex-col gap-4 px-4 pb-4 text-body">
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">{t('requests.availability')}</dt>
                  <dd>{slots.join(', ')}</dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">{t('requests.description')}</dt>
                  <dd className="whitespace-pre-line">{project.description}</dd>
                </div>
                {project.references.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">{t('requests.references')}</dt>
                    <dd>
                      <ReferenceGallery references={project.references} />
                    </dd>
                  </div>
                )}
              </dl>
            </details>
          </section>
          <div className="lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <MessageThread space="artist" projectId={project.id} notice={inviteNotice} />
          </div>
          <InternalNoteEditor key={project.id} projectId={project.id} note={project.internalNote} />
        </div>
      </article>
    );
  }

  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-8">{content}</main>;
}
