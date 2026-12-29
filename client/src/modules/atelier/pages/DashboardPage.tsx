import { useState } from 'react';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useNewScreen } from '@/hooks/useNewScreen';
import { NextSession } from '../components/NextSession';
import { ProjectBoard } from '../components/ProjectBoard';
import { ProjectSearch } from '../components/ProjectSearch';
import { useArtistDashboard } from '../hooks/useArtistDashboard';

export function DashboardPage() {
  const { t } = useTranslation();
  const headingRef = useNewScreen<HTMLHeadingElement>();
  const { data: dashboard } = useArtistDashboard();
  const [search, setSearch] = useState('');
  const notice: string | undefined = useLocation().state?.notice;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
          {t('dashboard.title')}
        </h1>
        <ProjectSearch value={search} onChange={setSearch} />
      </div>
      {notice && (
        <p role="status" className="rounded-lg border bg-card p-4 text-body">
          {notice}
        </p>
      )}
      {dashboard?.nextAppointment && <NextSession appointment={dashboard.nextAppointment} />}
      <ProjectBoard search={search} />
    </main>
  );
}
