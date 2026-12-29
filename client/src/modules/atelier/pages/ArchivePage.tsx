import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNewScreen } from '@/hooks/useNewScreen';
import { ProjectList } from '../components/ProjectList';
import { ProjectSearch } from '../components/ProjectSearch';
import { useArtistProjects } from '../hooks/useArtistProjects';
import { isClosedStatus } from '@inkflow/shared';
import { matchesSearch } from '../project-board';

export function ArchivePage() {
  const { t } = useTranslation();
  const headingRef = useNewScreen<HTMLHeadingElement>();
  const { data: projects, isPending, isError } = useArtistProjects();
  const [search, setSearch] = useState('');

  let content;
  if (isPending) {
    content = <p role="status">{t('common.loading')}</p>;
  } else if (isError) {
    content = <p role="alert">{t('common.genericError')}</p>;
  } else {
    const archived = projects.filter((project) => isClosedStatus(project.status) && matchesSearch(project, search));
    content = (
      <ProjectList
        projects={archived}
        emptyText={t('archive.empty')}
        className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      />
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
          {t('archive.title')}
        </h1>
        <ProjectSearch value={search} onChange={setSearch} />
      </div>
      {content}
    </main>
  );
}
