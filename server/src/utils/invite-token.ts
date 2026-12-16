import { createHash, randomBytes } from 'node:crypto';

const INVITE_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function hashInviteToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function createInvite() {
  const token = randomBytes(32).toString('base64url');
  const link = { inviteTokenHash: hashInviteToken(token), inviteExpiresAt: new Date(Date.now() + INVITE_DURATION_MS) };
  return { token: token, link: link };
}
