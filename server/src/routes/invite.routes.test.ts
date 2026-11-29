import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';
import { createArtistAccount, createClientAccount, createProject } from '../test/fixtures.js';
import { createInviteToken, INVITE_DURATION_MS } from '../utils/invite-token.js';
import { verifyPassword } from '../utils/password.js';

// Runs against a real PostgreSQL database (Docker locally, service container in CI)
const prefix = `invite-${Date.now()}`;
const accountIds: number[] = [];
let artistId: number;

const password = 'un-mot-de-passe';

async function createInvitedProject(email: string, expiresAt = new Date(Date.now() + INVITE_DURATION_MS)) {
  const invite = createInviteToken();
  const project = await createProject(artistId, null, {
    status: 'FRAMING',
    prospectEmail: email,
    inviteTokenHash: invite.hash,
    inviteExpiresAt: expiresAt,
  });
  return { token: invite.token, projectId: project.id };
}

beforeAll(async () => {
  const artist = await createArtistAccount(`${prefix}-ren`);
  accountIds.push(artist.id);
  artistId = artist.artist!.id;
});

afterAll(async () => {
  const projects = await prisma.project.findMany({ where: { artistId: artistId }, select: { clientId: true } });
  for (const project of projects) {
    if (project.clientId) accountIds.push(project.clientId);
  }
  await prisma.project.deleteMany({ where: { artistId: artistId } });
  await prisma.artist.delete({ where: { id: artistId } });
  await prisma.account.deleteMany({ where: { id: { in: accountIds } } });
  await prisma.$disconnect();
});

describe('GET /api/invites/:token', () => {
  it('returns the invite details', async () => {
    const { token } = await createInvitedProject(`${prefix}-get@example.com`);

    const res = await request(app).get(`/api/invites/${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ email: `${prefix}-get@example.com`, firstName: 'Léa', artistName: 'Ren', bodyArea: 'Nuque' });
  });

  it('returns 404 for an unknown token', async () => {
    const res = await request(app).get('/api/invites/unknown-token');

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'invite_not_found' });
  });

  it('returns 410 for an expired token', async () => {
    const { token } = await createInvitedProject(`${prefix}-expired@example.com`, new Date(Date.now() - 1000));

    const res = await request(app).get(`/api/invites/${token}`);

    expect(res.status).toBe(410);
    expect(res.body).toMatchObject({ code: 'invite_expired' });
  });
});

describe('POST /api/invites/:token', () => {
  it('creates the client account, links the project, clears the token and logs the client in', async () => {
    const email = `${prefix}-new@example.com`;
    const { token, projectId } = await createInvitedProject(email);

    const res = await request(app).post(`/api/invites/${token}`).send({ password: password, passwordConfirmation: password });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ role: 'CLIENT' });
    expect([res.headers['set-cookie']].flat().join(';')).toMatch(/auth=.+; .*HttpOnly/);

    const account = await prisma.account.findUniqueOrThrow({ where: { email: email } });
    expect(account.role).toBe('CLIENT');
    expect(account.passwordHash).not.toBe(password);
    expect(await verifyPassword(account.passwordHash, password)).toBe(true);

    const project = await prisma.project.findUniqueOrThrow({ where: { id: projectId } });
    expect(project.clientId).toBe(account.id);
    expect(project.inviteTokenHash).toBeNull();
    expect(project.inviteExpiresAt).toBeNull();
  });

  it('accepts the link only once', async () => {
    const { token } = await createInvitedProject(`${prefix}-once@example.com`);
    await request(app).post(`/api/invites/${token}`).send({ password: password, passwordConfirmation: password });

    const res = await request(app).post(`/api/invites/${token}`).send({ password: password, passwordConfirmation: password });

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'invite_not_found' });
  });

  it.each([
    [
      'a password shorter than 8 characters',
      { password: 'court', passwordConfirmation: 'court' },
      'password',
      'password_too_short',
    ],
    [
      'a different confirmation',
      { password: password, passwordConfirmation: 'autre-chose' },
      'passwordConfirmation',
      'password_mismatch',
    ],
  ])('returns 400 and creates nothing for %s', async (_case, body, field, code) => {
    const email = `${prefix}-invalid-${field}@example.com`;
    const { token } = await createInvitedProject(email);

    const res = await request(app).post(`/api/invites/${token}`).send(body);

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'validation_error', errors: { [field]: code } });
    expect(await prisma.account.findUnique({ where: { email: email } })).toBeNull();
  });

  it('returns 410 for an expired token', async () => {
    const { token } = await createInvitedProject(`${prefix}-expired-post@example.com`, new Date(Date.now() - 1000));

    const res = await request(app).post(`/api/invites/${token}`).send({ password: password, passwordConfirmation: password });

    expect(res.status).toBe(410);
  });

  it('returns 409 when an account already uses the email', async () => {
    const existing = await createClientAccount(`${prefix}-existing`);
    accountIds.push(existing.id);
    const { token } = await createInvitedProject(existing.email);

    const res = await request(app).post(`/api/invites/${token}`).send({ password: password, passwordConfirmation: password });

    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ code: 'account_exists' });
  });
});
