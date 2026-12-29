import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';
import { createArtistAccount, createClientAccount, createProject, sessionCookie } from '../test/fixtures.js';
import { hashInviteToken } from '../utils/invite-token.js';
import { sendMail } from '../utils/mailer.js';
import { AUTH_COOKIE } from '../utils/session.js';

vi.mock('../utils/mailer.js', () => ({ sendMail: vi.fn() }));
vi.mock('../utils/storage.js', () => ({ getFileUrl: (key: string) => Promise.resolve(`https://storage.test/${key}?signed`) }));

// Runs against a real PostgreSQL database (Docker locally, service container in CI)
const prefix = `artist-space-${Date.now()}`;
const accountIds: number[] = [];
const artistIds: number[] = [];
let artistCookie: string;
let clientCookie: string;
let emptyArtistCookie: string;
let artistAccountId: number;
let ownProjectId: number;
let otherProjectId: number;
let olderProjectId: number;
let framingProjectId: number;
let tagId: number;

beforeAll(async () => {
  const ren = await createArtistAccount(`${prefix}-ren`);
  const kai = await createArtistAccount(`${prefix}-kai`);
  const mia = await createArtistAccount(`${prefix}-mia`);
  const client = await createClientAccount(`${prefix}-client`);
  accountIds.push(ren.id, kai.id, mia.id, client.id);
  artistIds.push(ren.artist!.id, kai.artist!.id, mia.artist!.id);
  emptyArtistCookie = sessionCookie(mia.id, 'ARTIST');

  artistAccountId = ren.id;
  artistCookie = sessionCookie(ren.id, 'ARTIST');
  clientCookie = sessionCookie(client.id, 'CLIENT');
  const tag = await prisma.tag.create({ data: { name: `${prefix}-style` } });
  tagId = tag.id;

  // Dates fixed so the newest-first order is known
  olderProjectId = (await createProject(ren.artist!.id, null, { createdAt: new Date('2026-11-01T10:00:00Z') })).id;
  ownProjectId = (
    await createProject(ren.artist!.id, null, {
      createdAt: new Date('2026-11-10T10:00:00Z'),
      clientBudgetMin: 300,
      clientBudgetMax: 450,
      clientAvailability: ['TUE_PM'],
      tags: { create: [{ tagId }] },
    })
  ).id;
  framingProjectId = (await createProject(ren.artist!.id, null, { status: 'FRAMING' })).id;
  otherProjectId = (await createProject(kai.artist!.id)).id;
});

afterAll(async () => {
  await prisma.requestComment.deleteMany({ where: { project: { artistId: { in: artistIds } } } });
  await prisma.project.deleteMany({ where: { artistId: { in: artistIds } } });
  await prisma.artist.deleteMany({ where: { id: { in: artistIds } } });
  await prisma.account.deleteMany({ where: { id: { in: accountIds } } });
  await prisma.tag.delete({ where: { id: tagId } });
  await prisma.$disconnect();
});

describe('GET /api/artist/projects/:id', () => {
  it('returns 401 without a session', async () => {
    const res = await request(app).get(`/api/artist/projects/${ownProjectId}`);

    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ code: 'unauthenticated' });
  });

  it('returns 401 for an expired session', async () => {
    const expiredAt = Math.floor(Date.now() / 1000) - 60;
    const token = jwt.sign({ sub: String(artistAccountId), role: 'ARTIST', exp: expiredAt }, process.env.APP_SECRET!);

    const res = await request(app).get(`/api/artist/projects/${ownProjectId}`).set('Cookie', `${AUTH_COOKIE}=${token}`);

    expect(res.status).toBe(401);
  });

  it('returns 403 for a client', async () => {
    const res = await request(app).get(`/api/artist/projects/${ownProjectId}`).set('Cookie', clientCookie);

    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ code: 'forbidden' });
  });

  it('returns everything the prospect entered, and nothing more', async () => {
    const res = await request(app).get(`/api/artist/projects/${ownProjectId}`).set('Cookie', artistCookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: ownProjectId,
      status: 'REQUEST',
      createdAt: '2026-11-10T10:00:00.000Z',
      firstName: 'Léa',
      lastName: 'Martin',
      email: 'lea@example.com',
      bodyArea: 'Nuque',
      size: '8 cm',
      styles: [{ id: tagId, name: `${prefix}-style` }],
      budgetMin: 300,
      budgetMax: 450,
      description: 'Un ensō.',
      hasValidatedSketch: false,
      availability: ['TUE_PM'],
      flexibleSchedule: false,
      internalNote: '',
      hasPendingInvite: false,
      references: [],
    });
  });

  it('returns a temporary link for each reference image', async () => {
    const reference = await prisma.reference.create({
      data: { projectId: ownProjectId, file: 'references/koi.png', source: 'CLIENT' },
    });

    const res = await request(app).get(`/api/artist/projects/${ownProjectId}`).set('Cookie', artistCookie);
    await prisma.reference.delete({ where: { id: reference.id } });

    expect(res.body.references).toEqual([{ id: reference.id, url: 'https://storage.test/references/koi.png?signed' }]);
  });

  it("returns 404 for another artist's project, as if it did not exist", async () => {
    const res = await request(app).get(`/api/artist/projects/${otherProjectId}`).set('Cookie', artistCookie);

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'project_not_found' });
  });

  it('returns 404 for an unknown project', async () => {
    const res = await request(app).get('/api/artist/projects/2147483647').set('Cookie', artistCookie);

    expect(res.status).toBe(404);
  });

  it.each(['abc', '0', '0x10', '1e3', '2147483648'])('returns 400 for the malformed id %s', async (id) => {
    const res = await request(app).get(`/api/artist/projects/${id}`).set('Cookie', artistCookie);

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'validation_error', errors: { id: 'invalid_id' } });
  });
});

describe('GET /api/artist/dashboard', () => {
  it('returns 403 for a client', async () => {
    const res = await request(app).get('/api/artist/dashboard').set('Cookie', clientCookie);

    expect(res.status).toBe(403);
  });

  it('returns the public username and no session when none is planned', async () => {
    const res = await request(app).get('/api/artist/dashboard').set('Cookie', emptyArtistCookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ username: `${prefix}-mia`, nextAppointment: null });
  });

  it('returns the earliest confirmed session still to come', async () => {
    const day = 24 * 60 * 60 * 1000;
    const inTwoDays = new Date(Date.now() + 2 * day);
    await prisma.appointment.createMany({
      data: [
        { projectId: ownProjectId, date: new Date(Date.now() - day), durationMinutes: 60, status: 'CONFIRMED' },
        { projectId: ownProjectId, date: new Date(Date.now() + day), durationMinutes: 60, status: 'PROPOSED' },
        { projectId: ownProjectId, date: inTwoDays, durationMinutes: 90, status: 'CONFIRMED' },
        { projectId: otherProjectId, date: new Date(Date.now() + day), durationMinutes: 60, status: 'CONFIRMED' },
      ],
    });

    const res = await request(app).get('/api/artist/dashboard').set('Cookie', artistCookie);
    await prisma.appointment.deleteMany({ where: { projectId: { in: [ownProjectId, otherProjectId] } } });

    expect(res.body.nextAppointment).toEqual({
      projectId: ownProjectId,
      date: inTwoDays.toISOString(),
      durationMinutes: 90,
      firstName: 'Léa',
      lastName: 'Martin',
      bodyArea: 'Nuque',
    });
  });
});

describe('GET /api/artist/projects', () => {
  it('returns 403 for a client', async () => {
    const res = await request(app).get('/api/artist/projects').set('Cookie', clientCookie);

    expect(res.status).toBe(403);
  });

  it("lists only the artist's requests, newest first", async () => {
    const res = await request(app).get('/api/artist/projects?status=REQUEST').set('Cookie', artistCookie);

    expect(res.status).toBe(200);
    expect(res.body.map((project: { id: number }) => project.id)).toEqual([ownProjectId, olderProjectId]);
    expect(res.body[0]).toEqual({
      id: ownProjectId,
      status: 'REQUEST',
      createdAt: '2026-11-10T10:00:00.000Z',
      firstName: 'Léa',
      lastName: 'Martin',
      bodyArea: 'Nuque',
      styles: [{ id: tagId, name: `${prefix}-style` }],
      budgetMin: 300,
      budgetMax: 450,
      description: 'Un ensō.',
      hasValidatedSketch: false,
    });
  });

  it('lists every status without a filter', async () => {
    const res = await request(app).get('/api/artist/projects').set('Cookie', artistCookie);

    expect(res.body.map((project: { id: number }) => project.id)).toContain(framingProjectId);
    expect(res.body).toHaveLength(3);
  });

  it('flags a project whose sketch is validated', async () => {
    const sketch = await prisma.sketch.create({
      data: { projectId: framingProjectId, version: 1, originalFile: 'sketches/enso.png', status: 'VALIDATED' },
    });

    const res = await request(app).get('/api/artist/projects').set('Cookie', artistCookie);
    await prisma.sketch.delete({ where: { id: sketch.id } });

    const flagged = res.body.filter((project: { hasValidatedSketch: boolean }) => project.hasValidatedSketch);
    expect(flagged.map((project: { id: number }) => project.id)).toEqual([framingProjectId]);
  });

  it('returns an empty list when the artist has no request', async () => {
    const res = await request(app).get('/api/artist/projects?status=REQUEST').set('Cookie', emptyArtistCookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 400 for an unknown status', async () => {
    const res = await request(app).get('/api/artist/projects?status=DONE').set('Cookie', artistCookie);

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'validation_error', errors: { status: 'invalid_status' } });
  });
});

describe('POST /api/artist/projects/:id/accept and /decline', () => {
  let louAccountId: number;
  let louArtistId: number;
  let louCookie: string;
  let knownClientEmail: string;
  let knownClientId: number;

  const lastMail = () => vi.mocked(sendMail).mock.calls.at(-1)?.[0];

  beforeAll(async () => {
    const lou = await createArtistAccount(`${prefix}-lou`);
    const known = await createClientAccount(`${prefix}-known`);
    accountIds.push(lou.id, known.id);
    artistIds.push(lou.artist!.id);
    louAccountId = lou.id;
    louArtistId = lou.artist!.id;
    louCookie = sessionCookie(lou.id, 'ARTIST');
    knownClientEmail = known.email;
    knownClientId = known.id;
  });

  beforeEach(() => {
    vi.mocked(sendMail).mockClear();
  });

  it('moves the request to FRAMING, stores only a hash of the invite and emails the link', async () => {
    const project = await createProject(louArtistId, null, { prospectEmail: `${prefix}-new@example.com` });

    const res = await request(app)
      .post(`/api/artist/projects/${project.id}/accept`)
      .set('Cookie', louCookie)
      .send({ message: 'Pouvez-vous envoyer une photo de la zone ?' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: project.id, status: 'FRAMING' });

    const mail = lastMail();
    expect(mail?.to).toBe(`${prefix}-new@example.com`);
    expect(mail?.text).toContain('Pouvez-vous envoyer une photo de la zone ?');
    const token = mail?.text.match(/\/invite\/(\S+)/)?.[1];
    expect(token).toBeDefined();

    const saved = await prisma.project.findUniqueOrThrow({ where: { id: project.id } });
    expect(saved.inviteTokenHash).toBe(hashInviteToken(token!));
    expect(saved.inviteTokenHash).not.toBe(token);
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    expect(saved.inviteExpiresAt!.getTime() - Date.now()).toBeGreaterThan(sevenDays - 60_000);
  });

  it('saves the message as the first message of the request thread', async () => {
    const project = await createProject(louArtistId);

    await request(app).post(`/api/artist/projects/${project.id}/accept`).set('Cookie', louCookie).send({ message: 'Bonjour !' });

    const comments = await prisma.requestComment.findMany({ where: { projectId: project.id } });
    expect(comments).toHaveLength(1);
    expect(comments[0]).toMatchObject({ authorId: louAccountId, content: 'Bonjour !' });
  });

  it('saves no message when none is written', async () => {
    const project = await createProject(louArtistId);

    await request(app).post(`/api/artist/projects/${project.id}/accept`).set('Cookie', louCookie).send({ message: '   ' });

    expect(await prisma.requestComment.count({ where: { projectId: project.id } })).toBe(0);
  });

  it('links a known client directly, without an invitation', async () => {
    const project = await createProject(louArtistId, null, { prospectEmail: knownClientEmail });

    const res = await request(app).post(`/api/artist/projects/${project.id}/accept`).set('Cookie', louCookie).send({});

    expect(res.status).toBe(200);
    const saved = await prisma.project.findUniqueOrThrow({ where: { id: project.id } });
    expect(saved).toMatchObject({ clientId: knownClientId, inviteTokenHash: null });
    expect(lastMail()?.text).toContain('/login');
  });

  it('moves the request to CANCELLED and emails the message without saving it', async () => {
    const project = await createProject(louArtistId);

    const res = await request(app)
      .post(`/api/artist/projects/${project.id}/decline`)
      .set('Cookie', louCookie)
      .send({ message: 'Ce style ne fait pas partie de mon travail.' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: project.id, status: 'CANCELLED' });
    expect(lastMail()?.text).toContain('Ce style ne fait pas partie de mon travail.');
    expect(await prisma.requestComment.count({ where: { projectId: project.id } })).toBe(0);
  });

  it.each(['accept', 'decline'])('returns 409 when the request was already handled (%s)', async (action) => {
    const project = await createProject(louArtistId, null, { status: 'FRAMING' });

    const res = await request(app).post(`/api/artist/projects/${project.id}/${action}`).set('Cookie', louCookie).send({});

    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ code: 'request_already_handled' });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("returns 404 for another artist's request", async () => {
    const res = await request(app).post(`/api/artist/projects/${otherProjectId}/accept`).set('Cookie', louCookie).send({});

    expect(res.status).toBe(404);
    const other = await prisma.project.findUniqueOrThrow({ where: { id: otherProjectId } });
    expect(other.status).toBe('REQUEST');
  });

  it('returns 400 for a message over 1,000 characters', async () => {
    const project = await createProject(louArtistId);

    const res = await request(app)
      .post(`/api/artist/projects/${project.id}/decline`)
      .set('Cookie', louCookie)
      .send({ message: 'a'.repeat(1001) });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ errors: { message: 'too_long' } });
  });

  it('returns 403 for a client', async () => {
    const res = await request(app).post(`/api/artist/projects/${ownProjectId}/accept`).set('Cookie', clientCookie).send({});

    expect(res.status).toBe(403);
  });
});

describe('POST /api/artist/projects/:id/invite', () => {
  beforeEach(() => {
    vi.mocked(sendMail).mockClear();
  });

  it('replaces an expired link and emails the new one', async () => {
    const project = await createProject(artistIds[0], null, {
      status: 'FRAMING',
      prospectEmail: `${prefix}-pending@example.com`,
      inviteTokenHash: hashInviteToken(`${prefix}-old`),
      inviteExpiresAt: new Date('2026-11-01T10:00:00Z'),
    });
    const detail = await request(app).get(`/api/artist/projects/${project.id}`).set('Cookie', artistCookie);
    expect(detail.body.hasPendingInvite).toBe(true);

    const res = await request(app).post(`/api/artist/projects/${project.id}/invite`).set('Cookie', artistCookie);

    expect(res.status).toBe(204);
    const mail = vi.mocked(sendMail).mock.lastCall?.[0];
    expect(mail?.to).toBe(`${prefix}-pending@example.com`);
    const token = mail?.text.match(/\/invite\/(\S+)/)?.[1];
    expect((await request(app).get(`/api/invites/${token}`)).status).toBe(200);
    expect((await request(app).get(`/api/invites/${prefix}-old`)).status).toBe(404);
  });

  it('returns 409 without a pending invite', async () => {
    const detail = await request(app).get(`/api/artist/projects/${framingProjectId}`).set('Cookie', artistCookie);
    expect(detail.body.hasPendingInvite).toBe(false);

    const res = await request(app).post(`/api/artist/projects/${framingProjectId}/invite`).set('Cookie', artistCookie);

    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ code: 'no_pending_invite' });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("returns 404 for another artist's project", async () => {
    const res = await request(app).post(`/api/artist/projects/${otherProjectId}/invite`).set('Cookie', artistCookie);

    expect(res.status).toBe(404);
  });

  it('returns 403 for a client', async () => {
    const res = await request(app).post(`/api/artist/projects/${framingProjectId}/invite`).set('Cookie', clientCookie);

    expect(res.status).toBe(403);
  });
});

describe('PATCH /api/artist/projects/:id/note', () => {
  it('saves the note and returns it in the project detail', async () => {
    const res = await request(app)
      .patch(`/api/artist/projects/${ownProjectId}/note`)
      .set('Cookie', artistCookie)
      .send({ internalNote: '  Prévoir 2 h, peau sensible.  ' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ internalNote: 'Prévoir 2 h, peau sensible.' });
    const detail = await request(app).get(`/api/artist/projects/${ownProjectId}`).set('Cookie', artistCookie);
    expect(detail.body.internalNote).toBe('Prévoir 2 h, peau sensible.');
  });

  it('clears the note with an empty text', async () => {
    const res = await request(app)
      .patch(`/api/artist/projects/${ownProjectId}/note`)
      .set('Cookie', artistCookie)
      .send({ internalNote: '' });

    expect(res.status).toBe(200);
    const project = await prisma.project.findUniqueOrThrow({ where: { id: ownProjectId } });
    expect(project.internalNote).toBeNull();
  });

  it('returns 400 for a note over 5,000 characters', async () => {
    const res = await request(app)
      .patch(`/api/artist/projects/${ownProjectId}/note`)
      .set('Cookie', artistCookie)
      .send({ internalNote: 'a'.repeat(5001) });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ errors: { internalNote: 'too_long' } });
  });

  it("returns 404 for another artist's project", async () => {
    const res = await request(app)
      .patch(`/api/artist/projects/${otherProjectId}/note`)
      .set('Cookie', artistCookie)
      .send({ internalNote: 'Intrusion' });

    expect(res.status).toBe(404);
  });

  it('returns 403 for a client', async () => {
    const res = await request(app)
      .patch(`/api/artist/projects/${ownProjectId}/note`)
      .set('Cookie', clientCookie)
      .send({ internalNote: 'Intrusion' });

    expect(res.status).toBe(403);
  });
});
