import type { Prisma } from '@prisma/client';
import type { ProjectRequest, ProjectStatus } from '@inkflow/shared';
import { prisma } from '../db/prisma.js';
import type { AuthAccount } from '../utils/session.js';

// Maps the API vocabulary to the database columns; only renamed fields are listed.
// consent is checked by validation and is not stored.
export function createRequest(artistId: number, request: ProjectRequest, referenceFiles: string[]) {
  const {
    firstName,
    lastName,
    email,
    description,
    budgetMin,
    budgetMax,
    availability,
    flexibleSchedule,
    styleIds,
    consent,
    ...project
  } = request;

  return prisma.project.create({
    data: {
      ...project,
      artistId,
      prospectFirstName: firstName,
      prospectLastName: lastName,
      prospectEmail: email,
      clientNote: description,
      clientBudgetMin: budgetMin,
      clientBudgetMax: budgetMax,
      clientAvailability: availability,
      clientFlexibleSchedule: flexibleSchedule,
      tags: { create: styleIds.map((tagId) => ({ tagId })) },
      references: { create: referenceFiles.map((file) => ({ file, source: 'CLIENT' })) },
    },
    select: { id: true, status: true, createdAt: true },
  });
}

const artistListSelect = {
  id: true,
  status: true,
  createdAt: true,
  prospectFirstName: true,
  prospectLastName: true,
  bodyArea: true,
  clientBudgetMin: true,
  clientBudgetMax: true,
  clientNote: true,
  tags: { select: { tag: { select: { id: true, name: true } } } },
  sketches: { where: { status: 'VALIDATED' }, select: { id: true }, take: 1 },
} satisfies Prisma.ProjectSelect;

const artistDetailSelect = {
  ...artistListSelect,
  prospectEmail: true,
  size: true,
  clientAvailability: true,
  clientFlexibleSchedule: true,
  internalNote: true,
  inviteTokenHash: true,
  references: { where: { source: 'CLIENT' }, orderBy: { id: 'asc' }, select: { id: true, file: true } },
} satisfies Prisma.ProjectSelect;

// artistId is the Artist id, not the account id
export function findAllForArtist(accountId: number, status?: ProjectStatus) {
  return prisma.project.findMany({
    where: { artist: { accountId: accountId }, status: status },
    orderBy: { createdAt: 'desc' },
    select: artistListSelect,
  });
}

export function findForArtist(projectId: number, accountId: number) {
  return prisma.project.findFirst({
    where: { id: projectId, artist: { accountId: accountId } },
    select: artistDetailSelect,
  });
}

const clientListSelect = {
  id: true,
  status: true,
  createdAt: true,
  bodyArea: true,
  artist: { select: { account: { select: { firstName: true } } } },
} satisfies Prisma.ProjectSelect;

export function findAllForClient(accountId: number) {
  return prisma.project.findMany({
    where: { clientId: accountId },
    orderBy: { createdAt: 'desc' },
    select: clientListSelect,
  });
}

export async function updateInternalNote(projectId: number, accountId: number, internalNote: string) {
  const { count } = await prisma.project.updateMany({
    where: { id: projectId, artist: { accountId: accountId } },
    data: { internalNote: internalNote || null },
  });
  return count;
}

export function findForClient(projectId: number, accountId: number) {
  return prisma.project.findFirst({
    where: { id: projectId, clientId: accountId },
    select: { ...clientListSelect, size: true, clientNote: true },
  });
}

function ownedBy(account: AuthAccount): Prisma.ProjectWhereInput {
  if (account.role === 'ARTIST') {
    return { artist: { accountId: account.id } };
  }
  return { clientId: account.id };
}

export function findProjectForThread(projectId: number, account: AuthAccount) {
  return prisma.project.findFirst({
    where: { id: projectId, ...ownedBy(account) },
    select: {
      status: true,
      artist: { select: { account: { select: { firstName: true, email: true } } } },
      client: { select: { firstName: true, email: true } },
    },
  });
}

export function findRequestForDecision(projectId: number, accountId: number) {
  return prisma.project.findFirst({
    where: { id: projectId, artist: { accountId: accountId } },
    select: {
      prospectEmail: true,
      prospectFirstName: true,
      artist: { select: { account: { select: { firstName: true } } } },
    },
  });
}

type InviteLink = { inviteTokenHash: string; inviteExpiresAt: Date };
type ClientLink = { clientId: number } | InviteLink;

export function acceptRequest(projectId: number, accountId: number, link: ClientLink, message: string) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({
      where: { id: projectId, artist: { accountId: accountId }, status: 'REQUEST' },
      data: { status: 'FRAMING', ...link },
    });
    if (count === 1 && message) {
      await tx.requestComment.create({ data: { projectId: projectId, authorId: accountId, content: message } });
    }
    return count;
  });
}

export async function renewInvite(projectId: number, accountId: number, link: InviteLink) {
  const { count } = await prisma.project.updateMany({
    where: { id: projectId, artist: { accountId: accountId }, inviteTokenHash: { not: null } },
    data: link,
  });
  return count;
}

export async function declineRequest(projectId: number, accountId: number) {
  const { count } = await prisma.project.updateMany({
    where: { id: projectId, artist: { accountId: accountId }, status: 'REQUEST' },
    data: { status: 'CANCELLED' },
  });
  return count;
}

export function findByInviteHash(inviteTokenHash: string) {
  return prisma.project.findUnique({
    where: { inviteTokenHash: inviteTokenHash },
    select: {
      id: true,
      inviteExpiresAt: true,
      bodyArea: true,
      prospectEmail: true,
      prospectFirstName: true,
      prospectLastName: true,
      artist: { select: { account: { select: { firstName: true } } } },
    },
  });
}

type NewClient = { firstName: string; lastName: string; email: string; passwordHash: string };

// Clear the token first so the link works only once
export function activateInvite(projectId: number, inviteTokenHash: string, client: NewClient) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({
      where: { id: projectId, inviteTokenHash: inviteTokenHash, inviteExpiresAt: { gt: new Date() } },
      data: { inviteTokenHash: null, inviteExpiresAt: null },
    });
    if (count === 0) {
      return null;
    }
    const account = await tx.account.create({ data: { ...client, role: 'CLIENT' }, select: { id: true, role: true } });
    await tx.project.update({ where: { id: projectId }, data: { clientId: account.id } });
    return account;
  });
}
