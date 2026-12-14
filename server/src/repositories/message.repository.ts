import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma.js';

const messageSelect = {
  id: true,
  content: true,
  createdAt: true,
  authorId: true,
  author: { select: { firstName: true } },
} satisfies Prisma.RequestCommentSelect;

export function findMessages(projectId: number) {
  return prisma.requestComment.findMany({
    where: { projectId: projectId },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: messageSelect,
  });
}

export function createMessage(projectId: number, authorId: number, content: string) {
  return prisma.requestComment.create({
    data: { projectId: projectId, authorId: authorId, content: content },
    select: messageSelect,
  });
}
