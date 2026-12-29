// Must stay in sync with the ProjectStatus enum in server/prisma/schema.prisma
export const PROJECT_STATUSES = [
  'REQUEST',
  'FRAMING',
  'QUOTE_SENT',
  'QUOTE_ACCEPTED',
  'AWAITING_DEPOSIT',
  'CREATION',
  'SESSION_DONE',
  'COMPLETED',
  'ARCHIVED',
  'CANCELLED',
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const CLOSED_STATUSES = ['COMPLETED', 'ARCHIVED', 'CANCELLED'] as const satisfies readonly ProjectStatus[];
export type ClosedStatus = (typeof CLOSED_STATUSES)[number];

export function isClosedStatus(status: ProjectStatus): status is ClosedStatus {
  return CLOSED_STATUSES.some((closedStatus) => closedStatus === status);
}
