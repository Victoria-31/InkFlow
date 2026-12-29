import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { useArtistProjects } from '../hooks/useArtistProjects';
import {
  BOARD_COLUMNS,
  columnOf,
  loadSelectedColumn,
  matchesSearch,
  saveSelectedColumn,
  type BoardColumn,
} from '../project-board';
import { ProjectList } from './ProjectList';

const pillClass =
  'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-input px-4 text-body whitespace-nowrap outline-none hover:border-muted-foreground focus-visible:ring-3 focus-visible:ring-ring aria-pressed:border-primary-light aria-pressed:bg-primary/15 aria-pressed:font-semibold';

export function ProjectBoard({ search }: { search: string }) {
  const { t } = useTranslation();
  const { data: projects, isPending, isError } = useArtistProjects();
  const [mobileColumn, setMobileColumn] = useState(loadSelectedColumn);

  if (isPending) {
    return <p role="status">{t('common.loading')}</p>;
  }
  if (isError) {
    return <p role="alert">{t('common.genericError')}</p>;
  }

  function selectColumn(column: BoardColumn) {
    setMobileColumn(column);
    saveSelectedColumn(column);
  }

  const matching = projects.filter((project) => matchesSearch(project, search));
  const columns = BOARD_COLUMNS.map((column) => ({
    column,
    items: matching.filter((project) => columnOf(project) === column),
  }));

  return (
    <div className="@container/board flex flex-col gap-4">
      <div role="group" aria-label={t('board.columnsLabel')} className="flex gap-2 overflow-x-auto pb-2 @4xl/board:hidden">
        {columns.map(({ column, items }) => (
          <button
            key={column}
            type="button"
            aria-pressed={mobileColumn === column}
            onClick={() => selectColumn(column)}
            className={pillClass}
          >
            {t(`board.columns.${column}`)} <span className="font-normal text-muted-foreground">{items.length}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 @4xl/board:grid-cols-5 @4xl/board:gap-3">
        {columns.map(({ column, items }) => (
          <section
            key={column}
            aria-labelledby={`column-${column}`}
            className={cn('@container/column flex min-w-0 flex-col gap-3', column !== mobileColumn && 'hidden @4xl/board:flex')}
          >
            <h2
              id={`column-${column}`}
              className="sr-only text-body font-semibold @4xl/board:not-sr-only @4xl/board:flex @4xl/board:items-baseline @4xl/board:justify-between @4xl/board:gap-2 @4xl/board:sticky @4xl/board:top-0 @4xl/board:z-20 @4xl/board:border-b @4xl/board:bg-background @4xl/board:py-2"
            >
              {t(`board.columns.${column}`)} <span className="text-small font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <ProjectList projects={items} emptyText={t('board.emptyColumn')} className="grid @xl/column:grid-cols-2" />
          </section>
        ))}
      </div>
    </div>
  );
}
