import { prisma } from '../db/prisma.js';

export function findNextConfirmedForArtist(accountId: number, from: Date) {
  return prisma.appointment.findFirst({
    where: { status: 'CONFIRMED', date: { gte: from }, project: { artist: { accountId } } },
    orderBy: { date: 'asc' },
    select: {
      date: true,
      durationMinutes: true,
      project: { select: { id: true, prospectFirstName: true, prospectLastName: true, bodyArea: true } },
    },
  });
}
