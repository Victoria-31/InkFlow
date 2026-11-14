import type { ProjectSummary, RequestDecision } from '@inkflow/shared';
import { declinedEmail, invitationEmail, knownClientEmail } from '../emails/request-emails.js';
import { HttpError } from '../errors/http-error.js';
import * as accountRepository from '../repositories/account.repository.js';
import * as projectRepository from '../repositories/project.repository.js';
import { createInviteToken, INVITE_DURATION_MS } from '../utils/invite-token.js';
import { sendMail, type Mail } from '../utils/mailer.js';

async function findRequest(projectId: number, accountId: number) {
  const request = await projectRepository.findRequestForDecision(projectId, accountId);
  if (!request) {
    throw new HttpError(404, 'project_not_found');
  }
  return request;
}

function throwIfAlreadyHandled(count: number) {
  if (count === 0) {
    throw new HttpError(409, 'request_already_handled');
  }
}

async function sendWithoutFailing(mail: Mail) {
  try {
    await sendMail(mail);
  } catch (error) {
    console.error(error);
  }
}

export async function acceptRequest(projectId: number, accountId: number, decision: RequestDecision): Promise<ProjectSummary> {
  const request = await findRequest(projectId, accountId);
  const prospect = { email: request.prospectEmail, firstName: request.prospectFirstName };
  const artistName = request.artist.account.firstName;
  const account = await accountRepository.findByEmail(request.prospectEmail);

  if (account?.role === 'CLIENT') {
    const count = await projectRepository.acceptRequest(projectId, accountId, { clientId: account.id }, decision.message);
    throwIfAlreadyHandled(count);
    await sendWithoutFailing(knownClientEmail(prospect, artistName, decision.message));
  } else {
    const invite = createInviteToken();
    const link = { inviteTokenHash: invite.hash, inviteExpiresAt: new Date(Date.now() + INVITE_DURATION_MS) };
    const count = await projectRepository.acceptRequest(projectId, accountId, link, decision.message);
    throwIfAlreadyHandled(count);
    await sendWithoutFailing(invitationEmail(prospect, artistName, invite.token, decision.message));
  }

  return { id: projectId, status: 'FRAMING' };
}

export async function declineRequest(projectId: number, accountId: number, decision: RequestDecision): Promise<ProjectSummary> {
  const request = await findRequest(projectId, accountId);
  const count = await projectRepository.declineRequest(projectId, accountId);
  throwIfAlreadyHandled(count);
  await sendWithoutFailing(
    declinedEmail(
      { email: request.prospectEmail, firstName: request.prospectFirstName },
      request.artist.account.firstName,
      decision.message,
    ),
  );
  return { id: projectId, status: 'CANCELLED' };
}
