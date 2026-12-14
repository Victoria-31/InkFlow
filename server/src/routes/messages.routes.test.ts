import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';
import { createArtistAccount, createClientAccount, createProject, sessionCookie } from '../test/fixtures.js';
import { sendMail } from '../utils/mailer.js';

vi.mock('../utils/mailer.js', () => ({ sendMail: vi.fn() }));

// Runs against a real PostgreSQL database (Docker locally, service container in CI)
const prefix = `messages-${Date.now()}`;
const accountIds: number[] = [];
const artistIds: number[] = [];
let artistCookie: string;
let otherArtistCookie: string;
let clientCookie: string;
let otherClientCookie: string;
let clientEmail: string;
let artistEmail: string;
let openProjectId: number;
let closedProjectId: number;

const lastMail = () => vi.mocked(sendMail).mock.calls.at(-1)?.[0];

beforeAll(async () => {
  const ren = await createArtistAccount(`${prefix}-ren`);
  const kai = await createArtistAccount(`${prefix}-kai`);
  const client = await createClientAccount(`${prefix}-client`);
  const otherClient = await createClientAccount(`${prefix}-other`);
  accountIds.push(ren.id, kai.id, client.id, otherClient.id);
  artistIds.push(ren.artist!.id, kai.artist!.id);

  artistCookie = sessionCookie(ren.id, 'ARTIST');
  otherArtistCookie = sessionCookie(kai.id, 'ARTIST');
  clientCookie = sessionCookie(client.id, 'CLIENT');
  otherClientCookie = sessionCookie(otherClient.id, 'CLIENT');
  clientEmail = client.email;
  artistEmail = ren.email;

  openProjectId = (await createProject(ren.artist!.id, client.id, { status: 'FRAMING' })).id;
  closedProjectId = (await createProject(ren.artist!.id, client.id, { status: 'CANCELLED' })).id;
});

beforeEach(() => {
  vi.mocked(sendMail).mockClear();
});

afterAll(async () => {
  await prisma.requestComment.deleteMany({ where: { project: { artistId: { in: artistIds } } } });
  await prisma.project.deleteMany({ where: { artistId: { in: artistIds } } });
  await prisma.artist.deleteMany({ where: { id: { in: artistIds } } });
  await prisma.account.deleteMany({ where: { id: { in: accountIds } } });
  await prisma.$disconnect();
});

describe('project thread', () => {
  it('starts empty and open', async () => {
    const res = await request(app).get(`/api/artist/projects/${openProjectId}/messages`).set('Cookie', artistCookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ messages: [], isOpen: true });
  });

  it('starts with the acceptance message', async () => {
    const project = await createProject(artistIds[0], null, { status: 'REQUEST' });
    await request(app)
      .post(`/api/artist/projects/${project.id}/accept`)
      .set('Cookie', artistCookie)
      .send({ message: 'Avec plaisir !' });
    await request(app)
      .post(`/api/artist/projects/${project.id}/messages`)
      .set('Cookie', artistCookie)
      .send({ content: 'Une photo ?' });

    const res = await request(app).get(`/api/artist/projects/${project.id}/messages`).set('Cookie', artistCookie);

    expect(res.body.messages.map((message: { content: string }) => message.content)).toEqual(['Avec plaisir !', 'Une photo ?']);
  });

  it('adds the artist message and emails the client', async () => {
    const res = await request(app)
      .post(`/api/artist/projects/${openProjectId}/messages`)
      .set('Cookie', artistCookie)
      .send({ content: '  Pouvez-vous envoyer une photo ?  ' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      content: 'Pouvez-vous envoyer une photo ?',
      createdAt: expect.any(String),
      authorName: 'Ren',
      isMine: true,
    });
    expect(lastMail()).toMatchObject({ to: clientEmail });
    expect(lastMail()?.text).toContain(`/my-projects/${openProjectId}`);
  });

  it('shows the same thread to the client, who answers and emails the artist', async () => {
    const post = await request(app)
      .post(`/api/client/projects/${openProjectId}/messages`)
      .set('Cookie', clientCookie)
      .send({ content: 'Je vous l’envoie ce soir.' });

    expect(post.status).toBe(201);
    expect(lastMail()).toMatchObject({ to: artistEmail });
    expect(lastMail()?.text).toContain(`/artist/projects/${openProjectId}`);

    const res = await request(app).get(`/api/client/projects/${openProjectId}/messages`).set('Cookie', clientCookie);

    expect(res.body.isOpen).toBe(true);
    expect(
      res.body.messages.map((message: { authorName: string; isMine: boolean }) => [message.authorName, message.isMine]),
    ).toEqual([
      ['Ren', false],
      ['Léa', true],
    ]);
  });

  it.each([
    ['an empty message', '   '],
    ['a message over 2,000 characters', 'a'.repeat(2001)],
  ])('returns 400 for %s', async (_case, content) => {
    const res = await request(app)
      .post(`/api/artist/projects/${openProjectId}/messages`)
      .set('Cookie', artistCookie)
      .send({ content: content });

    expect(res.status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('is read-only once the project is closed', async () => {
    const thread = await request(app).get(`/api/client/projects/${closedProjectId}/messages`).set('Cookie', clientCookie);
    const post = await request(app)
      .post(`/api/client/projects/${closedProjectId}/messages`)
      .set('Cookie', clientCookie)
      .send({ content: 'Bonjour' });

    expect(thread.body.isOpen).toBe(false);
    expect(post.status).toBe(409);
    expect(post.body).toMatchObject({ code: 'thread_closed' });
  });

  it.each([
    ['another artist', () => `/api/artist/projects/${openProjectId}/messages`, () => otherArtistCookie],
    ['another client', () => `/api/client/projects/${openProjectId}/messages`, () => otherClientCookie],
  ])('returns 404 to %s', async (_case, url, cookie) => {
    const read = await request(app).get(url()).set('Cookie', cookie());
    const write = await request(app).post(url()).set('Cookie', cookie()).send({ content: 'Bonjour' });

    expect(read.status).toBe(404);
    expect(write.status).toBe(404);
  });
});
