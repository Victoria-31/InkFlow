import type { Prisma } from '@prisma/client';
import type { ArtistProfileUpdate } from '@inkflow/shared';
import { prisma } from '../db/prisma.js';

export function findPublicProfileByUsername(username: string) {
  return prisma.artist.findUnique({
    where: { username },
    select: {
      username: true,
      bio: true,
      city: true,
      portrait: true,
      workingSlots: true,
      account: { select: { firstName: true, lastName: true } },
      tags: { select: { tag: { select: { id: true, name: true } } } },
    },
  });
}

export function findByUsername(username: string) {
  return prisma.artist.findUnique({
    where: { username },
    select: { id: true, workingSlots: true, account: { select: { firstName: true, email: true } } },
  });
}

const profileSelect = {
  username: true,
  city: true,
  address: true,
  bio: true,
  portrait: true,
  workingSlots: true,
  account: { select: { firstName: true, lastName: true } },
  tags: { select: { tagId: true } },
} satisfies Prisma.ArtistSelect;

export function findProfileByAccountId(accountId: number) {
  return prisma.artist.findUnique({ where: { accountId }, select: profileSelect });
}

export function updateProfile(accountId: number, { styleIds, ...profile }: ArtistProfileUpdate) {
  return prisma.artist.update({
    where: { accountId },
    data: { ...profile, tags: { deleteMany: {}, create: styleIds.map((tagId) => ({ tagId })) } },
    select: profileSelect,
  });
}

export function findPortraitByAccountId(accountId: number) {
  return prisma.artist.findUnique({ where: { accountId }, select: { portrait: true } });
}

export function updatePortrait(accountId: number, portrait: string) {
  return prisma.artist.update({ where: { accountId }, data: { portrait }, select: { portrait: true } });
}
