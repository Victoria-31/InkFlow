import { useTranslation } from 'react-i18next';
import { LogoutButton } from '@/components/LogoutButton';
import { useNewScreen } from '@/hooks/useNewScreen';
import { ProjectCard } from '../components/ProjectCard';
import { useClientProjects } from '../hooks/useClientProjects';

export function MyProjectsPage() {
  const { t } = useTranslation();
  const headingRef = useNewScreen<HTMLHeadingElement>();
  const { data: projects, isPending, isError } = useClientProjects();

  let content;
  if (isPending) {
    content = <p role="status">{t('common.loading')}</p>;
  } else if (isError) {
    content = <p role="alert">{t('common.genericError')}</p>;
  } else if (projects.length === 0) {
    content = (
      <section aria-labelledby="no-project" className="flex flex-col gap-2 rounded-lg border bg-card p-6">
        <h2 id="no-project" className="text-body font-semibold">
          {t('myProjects.emptyTitle')}
        </h2>
        <p className="text-body text-muted-foreground">{t('myProjects.emptyText')}</p>
      </section>
    );
  } else {
    content = (
      <ul aria-label={t('myProjects.listLabel')} className="flex flex-col gap-3">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
          {t('myProjects.title')}
        </h1>
        <LogoutButton />
      </div>
      {content}
    </main>
  );
}
