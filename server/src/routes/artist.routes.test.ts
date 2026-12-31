import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_IMAGE_BYTES } from '@inkflow/shared';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';
import { sendMail } from '../utils/mailer.js';
import { deleteFiles, uploadFiles } from '../utils/storage.js';

vi.mock('../utils/mailer.js', () => ({ sendMail: vi.fn() }));
vi.mock('../utils/storage.js', () => ({ uploadFiles: vi.fn(), deleteFiles: vi.fn(() => Promise.resolve()) }));

// Runs against a real PostgreSQL database (Docker locally, service container in CI)
const username = `test-artist-${Date.now()}`;
let artistId: number;
let accountId: number;
let tagId: number;

const validRequest = () => ({
  firstName: 'Léa',
  lastName: 'Martin',
  email: `lea-${Date.now()}@example.com`,
  bodyArea: 'Nuque',
  size: '8 cm',
  styleIds: [tagId],
  budgetMin: 300,
  budgetMax: 450,
  description: 'Un ensō avec quelques tiges de bambou.',
  availability: ['TUE_PM'],
  flexibleSchedule: false,
  consent: true,
});

function sendRequest(body: object, images: Buffer[] = [], artist = username) {
  const req = request(app).post(`/api/artists/${artist}/projects`).field('request', JSON.stringify(body));
  images.forEach((image, index) => req.attach('references', image, `image-${index}.png`));
  return req;
}

const countProjects = () => prisma.project.count({ where: { artistId } });

beforeAll(async () => {
  const tag = await prisma.tag.upsert({ where: { name: 'Test style' }, update: {}, create: { name: 'Test style' } });
  tagId = tag.id;

  const account = await prisma.account.create({
    data: {
      firstName: 'Ren',
      lastName: 'Test',
      email: `${username}@example.com`,
      passwordHash: 'not-a-real-hash',
      role: 'ARTIST',
      artist: { create: { username, city: 'Lyon', workingSlots: ['TUE_PM', 'SAT_AM'] } },
    },
    include: { artist: true },
  });
  accountId = account.id;
  artistId = account.artist!.id;
});

beforeEach(async () => {
  vi.mocked(sendMail).mockClear();
  vi.mocked(uploadFiles).mockClear();
  vi.mocked(deleteFiles).mockClear();
  await prisma.reference.deleteMany({ where: { project: { artistId } } });
  await prisma.project.deleteMany({ where: { artistId } });
});

afterAll(async () => {
  await prisma.reference.deleteMany({ where: { project: { artistId } } });
  await prisma.project.deleteMany({ where: { artistId } });
  await prisma.artist.delete({ where: { id: artistId } });
  await prisma.account.delete({ where: { id: accountId } });
  await prisma.tag.delete({ where: { id: tagId } });
  await prisma.$disconnect();
});

describe('GET /api/artists/:username', () => {
  it('returns the public profile with styles and working half-days', async () => {
    const res = await request(app).get(`/api/artists/${username}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ username, firstName: 'Ren', city: 'Lyon', workingSlots: ['TUE_PM', 'SAT_AM'] });
    expect(res.body.allStyles).toContainEqual({ id: tagId, name: 'Test style' });
  });

  it('returns 404 for an unknown artist', async () => {
    const res = await request(app).get('/api/artists/nobody-here');

    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.body).toMatchObject({ type: 'about:blank', title: 'Not Found', status: 404, code: 'artist_not_found' });
  });
});

describe('POST /api/artists/:username/projects', () => {
  it('creates a REQUEST project linked to the artist, without creating an account', async () => {
    const body = validRequest();
    const res = await sendRequest(body);

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('REQUEST');

    const project = await prisma.project.findUniqueOrThrow({ where: { id: res.body.id }, include: { tags: true } });
    expect(project).toMatchObject({ artistId, clientId: null, prospectEmail: body.email, clientAvailability: ['TUE_PM'] });
    expect(project.tags).toHaveLength(1);
    expect(await prisma.account.count({ where: { email: body.email } })).toBe(0);
  });

  it('emails the artist a link to the new request', async () => {
    const res = await sendRequest(validRequest());

    expect(sendMail).toHaveBeenCalledOnce();
    const mail = vi.mocked(sendMail).mock.lastCall?.[0];
    expect(mail?.to).toBe(`${username}@example.com`);
    expect(mail?.text).toContain(`/artist/requests/${res.body.id}`);
  });

  it('saves the request even when the email fails', async () => {
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    vi.mocked(sendMail).mockRejectedValueOnce(new Error('SMTP down'));

    const res = await sendRequest(validRequest());

    expect(res.status).toBe(201);
    expect(await countProjects()).toBe(1);
  });

  it('returns every error at once, cross-field rules included, and creates nothing', async () => {
    const res = await sendRequest({});

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ status: 400, code: 'validation_error' });
    expect(res.body.errors).toMatchObject({
      firstName: 'required',
      lastName: 'required',
      email: 'required',
      bodyArea: 'required',
      size: 'required',
      description: 'required',
      availability: 'availability_required',
      consent: 'consent_required',
    });
    expect(await countProjects()).toBe(0);
  });

  it('rejects a malformed email', async () => {
    const res = await sendRequest({ ...validRequest(), email: 'lea@' });

    expect(res.status).toBe(400);
    expect(res.body.errors.email).toBe('invalid_email');
  });

  it('accepts a request without style', async () => {
    const res = await sendRequest({ ...validRequest(), styleIds: [] });

    expect(res.status).toBe(201);
  });

  it('requires the consent to be given', async () => {
    const res = await sendRequest({ ...validRequest(), consent: false });

    expect(res.status).toBe(400);
    expect(res.body.errors.consent).toBe('consent_required');
    expect(await countProjects()).toBe(0);
  });

  it('accepts a request without budget', async () => {
    const { budgetMin, budgetMax, ...body } = validRequest();
    const res = await sendRequest(body);

    expect(res.status).toBe(201);
  });

  it('rejects a minimum budget above the maximum, or a non-positive amount', async () => {
    const reversed = await sendRequest({ ...validRequest(), budgetMin: 500, budgetMax: 300 });
    const zero = await sendRequest({ ...validRequest(), budgetMin: 0 });

    expect(reversed.status).toBe(400);
    expect(reversed.body.errors.budgetMax).toBe('budget_order');
    expect(zero.status).toBe(400);
    expect(zero.body.errors.budgetMin).toBe('invalid_budget');
  });

  it('requires at least one half-day unless the schedule is flexible', async () => {
    const none = await sendRequest({ ...validRequest(), availability: [] });
    const flexible = await sendRequest({ ...validRequest(), availability: [], flexibleSchedule: true });

    expect(none.status).toBe(400);
    expect(none.body.errors.availability).toBe('availability_required');
    expect(flexible.status).toBe(201);
  });

  it('rejects a half-day the artist does not work', async () => {
    const res = await sendRequest({ ...validRequest(), availability: ['MON_AM'] });

    expect(res.status).toBe(400);
    expect(res.body.errors.availability).toBe('not_working_slot');
    expect(await countProjects()).toBe(0);
  });

  it('rejects an unknown style', async () => {
    const res = await sendRequest({ ...validRequest(), styleIds: [999999] });

    expect(res.status).toBe(400);
    expect(res.body.errors.styleIds).toBe('unknown_style');
  });

  it('rejects texts above their maximum length', async () => {
    const res = await sendRequest({ ...validRequest(), description: 'a'.repeat(2001), firstName: 'a'.repeat(101) });

    expect(res.status).toBe(400);
    expect(res.body.errors).toMatchObject({ description: 'too_long', firstName: 'too_long' });
  });

  it('returns 404 for an unknown artist', async () => {
    const res = await sendRequest(validRequest(), [], 'nobody-here');

    expect(res.status).toBe(404);
  });
});

describe('POST /api/artists/:username/projects with reference images', () => {
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(32)]);

  it('stores each image and links it to the project', async () => {
    const res = await sendRequest(validRequest(), [png, png]);

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('REQUEST');
    const references = await prisma.reference.findMany({ where: { projectId: res.body.id }, orderBy: { id: 'asc' } });
    const uploaded = vi.mocked(uploadFiles).mock.lastCall![0];
    expect(references.map((reference) => reference.file)).toEqual(uploaded.map((file) => file.key));
    expect(references).toHaveLength(2);
    expect(references[0].source).toBe('CLIENT');
    expect(uploaded[0].contentType).toBe('image/png');
  });

  it('rejects a file that is not an image, whatever its name', async () => {
    const res = await sendRequest(validRequest(), [Buffer.from('<script>alert(1)</script>')]);

    expect(res.status).toBe(400);
    expect(res.body.errors.references).toBe('invalid_image');
    expect(uploadFiles).not.toHaveBeenCalled();
    expect(await countProjects()).toBe(0);
  });

  it('rejects an image above 10 MB', async () => {
    const res = await sendRequest(validRequest(), [Buffer.concat([png, Buffer.alloc(MAX_IMAGE_BYTES)])]);

    expect(res.status).toBe(413);
    expect(res.body.errors.references).toBe('image_too_large');
    expect(await countProjects()).toBe(0);
  });

  it('rejects more than 3 images', async () => {
    const res = await sendRequest(validRequest(), [png, png, png, png]);

    expect(res.status).toBe(400);
    expect(res.body.errors.references).toBe('too_many_images');
    expect(await countProjects()).toBe(0);
  });

  it('rejects a malformed request field', async () => {
    const res = await request(app).post(`/api/artists/${username}/projects`).field('request', '{oops');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('invalid_json');
  });

  it('creates nothing and cleans up when the storage fails', async () => {
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    vi.mocked(uploadFiles).mockRejectedValueOnce(new Error('storage down'));

    const res = await sendRequest(validRequest(), [png]);

    expect(res.status).toBe(500);
    expect(await countProjects()).toBe(0);
    expect(deleteFiles).toHaveBeenCalledOnce();
    expect(sendMail).not.toHaveBeenCalled();
  });
});
