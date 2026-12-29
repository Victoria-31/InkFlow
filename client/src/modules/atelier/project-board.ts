import { isClosedStatus, type ArtistProjectListItem, type ClosedStatus, type ProjectStatus } from '@inkflow/shared';

export const BOARD_COLUMNS = ['requests', 'quote', 'creation', 'ready', 'aftercare'] as const;
export type BoardColumn = (typeof BOARD_COLUMNS)[number];

const SELECTED_COLUMN_KEY = 'inkflow.board.column';

export function loadSelectedColumn(): BoardColumn {
  const saved = sessionStorage.getItem(SELECTED_COLUMN_KEY);
  return BOARD_COLUMNS.find((column) => column === saved) ?? 'requests';
}

export function saveSelectedColumn(column: BoardColumn) {
  sessionStorage.setItem(SELECTED_COLUMN_KEY, column);
}

const COLUMN_BY_STATUS: Record<Exclude<ProjectStatus, ClosedStatus>, BoardColumn> = {
  REQUEST: 'requests',
  FRAMING: 'quote',
  QUOTE_SENT: 'quote',
  QUOTE_ACCEPTED: 'quote',
  AWAITING_DEPOSIT: 'quote',
  CREATION: 'creation',
  SESSION_DONE: 'aftercare',
};

export function columnOf(project: ArtistProjectListItem): BoardColumn | undefined {
  if (isClosedStatus(project.status)) {
    return undefined;
  }
  const column = COLUMN_BY_STATUS[project.status];
  if (column === 'creation' && project.hasValidatedSketch) {
    return 'ready';
  }
  return column;
}

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase();
}

export function matchesSearch(project: ArtistProjectListItem, search: string) {
  const searchable = [
    project.firstName,
    project.lastName,
    project.bodyArea,
    project.description,
    ...project.styles.map((style) => style.name),
  ].join(' ');
  return normalize(searchable).includes(normalize(search.trim()));
}
