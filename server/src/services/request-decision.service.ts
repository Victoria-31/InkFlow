import type { ProjectSummary, RequestDecision } from '@inkflow/shared';
import { declinedEmail, invitationEmail, knownClientEmail } from '../emails/request-emails.js';
import { HttpError } from '../errors/http-error.js';
import * as accountRepository from '../repositories/account.repository.js';
import * as projectRepository from '../repositories/project.repository.js';
import { createInvite } from '../utils/invite-token.js';
import { sendMail } from '../utils/mailer.js';
import { sendWithoutFailing } from '../utils/send-without-failing.js';

async function findRequest(projectId: number, accountId: number) {
  const request = await projectRepository.findRequestForDecision(projectId, accountId);
  if (!request) {
    throw new HttpError(404, 'project_not_found');
  }
  return {
    prospect: { email: request.prospectEmail, firstName: request.prospectFirstName },
    artistName: request.artist.account.firstName,
  };
}

function throwIfAlreadyHandled(count: number) {
  if (count === 0) {
    throw new HttpError(409, 'request_already_handled');
  }
}

export async function acceptRequest(projectId: number, accountId: number, decision: RequestDecision): Promise<ProjectSummary> {
  const { prospect, artistName } = await findRequest(projectId, accountId);
  const account = await accountRepository.findByEmail(prospect.email);

  if (account?.role === 'CLIENT') {
    const count = await projectRepository.acceptRequest(projectId, accountId, { clientId: account.id }, decision.message);
    throwIfAlreadyHandled(count);
    await sendWithoutFailing(knownClientEmail(prospect, artistName, decision.message));
  } else {
    const invite = createInvite();
    const count = await projectRepository.acceptRequest(projectId, accountId, invite.link, decision.message);
    throwIfAlreadyHandled(count);
    await sendWithoutFailing(invitationEmail(prospect, artistName, invite.token, decision.message));
  }

  return { id: projectId, status: 'FRAMING' };
}

export async function resendInvite(projectId: number, accountId: number) {
  const { prospect, artistName } = await findRequest(projectId, accountId);
  const invite = createInvite();
  const count = await projectRepository.renewInvite(projectId, accountId, invite.link);
  if (count === 0) {
    throw new HttpError(409, 'no_pending_invite');
  }
  await sendMail(invitationEmail(prospect, artistName, invite.token, ''));
}

export async function declineRequest(projectId: number, accountId: number, decision: RequestDecision): Promise<ProjectSummary> {
  const { prospect, artistName } = await findRequest(projectId, accountId);
  const count = await projectRepository.declineRequest(projectId, accountId);
  throwIfAlreadyHandled(count);
  await sendWithoutFailing(declinedEmail(prospect, artistName, decision.message));
  return { id: projectId, status: 'CANCELLED' };
}
