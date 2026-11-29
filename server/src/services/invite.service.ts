import type { ActivateAccountInput, Invite } from '@inkflow/shared';
import { HttpError } from '../errors/http-error.js';
import * as accountRepository from '../repositories/account.repository.js';
import * as projectRepository from '../repositories/project.repository.js';
import { hashInviteToken } from '../utils/invite-token.js';
import { hashPassword } from '../utils/password.js';
import { signAuthToken } from '../utils/session.js';

async function findValidInvite(token: string) {
  const project = await projectRepository.findByInviteHash(hashInviteToken(token));
  if (!project) {
    throw new HttpError(404, 'invite_not_found');
  }
  if (!project.inviteExpiresAt || project.inviteExpiresAt < new Date()) {
    throw new HttpError(410, 'invite_expired');
  }
  return project;
}

export async function getInvite(token: string): Promise<Invite> {
  const project = await findValidInvite(token);
  return {
    email: project.prospectEmail,
    firstName: project.prospectFirstName,
    artistName: project.artist.account.firstName,
    bodyArea: project.bodyArea,
  };
}

export async function activateInvite(token: string, input: ActivateAccountInput) {
  const project = await findValidInvite(token);
  if (await accountRepository.findByEmail(project.prospectEmail)) {
    throw new HttpError(409, 'account_exists');
  }

  const account = await projectRepository.activateInvite(project.id, hashInviteToken(token), {
    firstName: project.prospectFirstName,
    lastName: project.prospectLastName,
    email: project.prospectEmail,
    passwordHash: await hashPassword(input.password),
  });
  if (!account) {
    throw new HttpError(404, 'invite_not_found');
  }

  return { token: signAuthToken({ sub: String(account.id), role: account.role }), role: account.role };
}
