import type { Message, MessageInput, ProjectStatus, Thread } from '@inkflow/shared';
import { newMessageEmail } from '../emails/request-emails.js';
import { HttpError } from '../errors/http-error.js';
import * as messageRepository from '../repositories/message.repository.js';
import * as projectRepository from '../repositories/project.repository.js';
import { sendWithoutFailing } from '../utils/send-without-failing.js';
import type { AuthAccount } from '../utils/session.js';

const OPEN_STATUSES: ProjectStatus[] = ['FRAMING', 'QUOTE_SENT'];

type MessageRow = Awaited<ReturnType<typeof messageRepository.findMessages>>[number];

function toMessage(message: MessageRow, account: AuthAccount): Message {
  return {
    id: message.id,
    content: message.content,
    createdAt: message.createdAt.toISOString(),
    authorName: message.author.firstName,
    isMine: message.authorId === account.id,
  };
}

async function findProject(projectId: number, account: AuthAccount) {
  const project = await projectRepository.findProjectForThread(projectId, account);
  if (!project) {
    throw new HttpError(404, 'project_not_found');
  }
  return project;
}

export async function getThread(projectId: number, account: AuthAccount): Promise<Thread> {
  const project = await findProject(projectId, account);
  const messages = await messageRepository.findMessages(projectId);
  return {
    messages: messages.map((message) => toMessage(message, account)),
    isOpen: OPEN_STATUSES.includes(project.status),
  };
}

export async function postMessage(projectId: number, account: AuthAccount, input: MessageInput): Promise<Message> {
  const project = await findProject(projectId, account);
  if (!OPEN_STATUSES.includes(project.status)) {
    throw new HttpError(409, 'thread_closed');
  }

  const message = await messageRepository.createMessage(projectId, account.id, input.content);

  const authorName = message.author.firstName;
  if (account.role === 'CLIENT') {
    void sendWithoutFailing(newMessageEmail(project.artist.account, authorName, `/artist/projects/${projectId}`));
  } else if (project.client) {
    void sendWithoutFailing(newMessageEmail(project.client, authorName, `/my-projects/${projectId}`));
  }

  return toMessage(message, account);
}
