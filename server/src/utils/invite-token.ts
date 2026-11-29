import { createHash, randomBytes } from 'node:crypto';

export const INVITE_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function hashInviteToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function createInviteToken() {
  const token = randomBytes(32).toString('base64url');
  return { token: token, hash: hashInviteToken(token) };
}
