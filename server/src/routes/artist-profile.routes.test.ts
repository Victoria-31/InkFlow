import request from 'supertest';
import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_IMAGE_BYTES, usernameSchema } from '@inkflow/shared';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';
import { createArtistAccount, createClientAccount, sessionCookie } from '../test/fixtures.js';
import { deleteFiles, uploadFiles } from '../utils/storage.js';

vi.mock('../utils/storage.js', () => ({
  uploadFiles: vi.fn(() => Promise.resolve()),
  deleteFiles: vi.fn(() => Promise.resolve()),
  getFileUrl: (key: string) => Promise.resolve(`https://storage.test/${key}?signed`),
}));

const prefix = `artist-profile-${Date.now()}`;
const accountIds: number[] = [];
let artistCookie: string;
let clientCookie: string;
let artistAccountId: number;
let username: string;
let tagIds: number[];
let photo: Buffer;

const validProfile = { city: '', address: '', bio: '', workingSlots: [], styleIds: [] };

beforeAll(async () => {
  const artist = await createArtistAccount(prefix);
  const client = await createClientAccount(`${prefix}-client`);
  accountIds.push(artist.id, client.id);
  artistAccountId = artist.id;
  username = artist.artist!.username;
  artistCookie = sessionCookie(artist.id, 'ARTIST');
  clientCookie = sessionCookie(client.id, 'CLIENT');
  const tags = await Promise.all(
    ['a', 'b'].map((name) => prisma.tag.create({ data: { name: `${prefix}-${name}` }, select: { id: true } })),
  );
  tagIds = tags.map((tag) => tag.id);
  photo = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#336699' } })
    .jpeg()
    .toBuffer();
});

beforeEach(() => {
  vi.mocked(uploadFiles).mockClear();
  vi.mocked(deleteFiles).mockClear();
});

afterAll(async () => {
  await prisma.artist.deleteMany({ where: { accountId: { in: accountIds } } });
  await prisma.account.deleteMany({ where: { id: { in: accountIds } } });
  await prisma.tag.deleteMany({ where: { id: { in: tagIds } } });
  await prisma.$disconnect();
});

describe('GET /api/artist/profile', () => {
  it('returns 401 without a session', async () => {
    const res = await request(app).get('/api/artist/profile');

    expect(res.status).toBe(401);
  });

  it('returns 403 for a client', async () => {
    const res = await request(app).get('/api/artist/profile').set('Cookie', clientCookie);

    expect(res.status).toBe(403);
  });

  it('returns the artist profile and every style to choose from', async () => {
    const res = await request(app).get('/api/artist/profile').set('Cookie', artistCookie);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      username,
      firstName: 'Ren',
      city: null,
      address: null,
      bio: null,
      portrait: null,
      workingSlots: [],
      styleIds: [],
    });
    expect(res.body.allStyles.map((style: { id: number }) => style.id)).toEqual(expect.arrayContaining(tagIds));
    expect(res.body).not.toHaveProperty('accountId');
  });
});

describe('PUT /api/artist/profile', () => {
  it('saves the profile with trimmed texts and ordered half-days', async () => {
    const res = await request(app)
      .put('/api/artist/profile')
      .set('Cookie', artistCookie)
      .send({
        city: '  Lyon ',
        address: '3 rue de la Paix',
        bio: '',
        workingSlots: ['SAT_AM', 'TUE_PM', 'SAT_AM'],
        styleIds: [tagIds[1], tagIds[0], tagIds[1]],
      });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ city: 'Lyon', address: '3 rue de la Paix', bio: null, workingSlots: ['TUE_PM', 'SAT_AM'] });
    expect([...res.body.styleIds].sort()).toEqual([...tagIds].sort());
    const saved = await prisma.artist.findUniqueOrThrow({ where: { accountId: artistAccountId }, include: { tags: true } });
    expect(saved.city).toBe('Lyon');
    expect(saved.tags).toHaveLength(2);
  });

  it('replaces the styles and keeps the username', async () => {
    const res = await request(app)
      .put('/api/artist/profile')
      .set('Cookie', artistCookie)
      .send({ ...validProfile, username: 'someone-else', styleIds: [tagIds[0]] });

    expect(res.status).toBe(200);
    expect(res.body.username).toBe(username);
    expect(res.body.styleIds).toEqual([tagIds[0]]);
  });

  it('returns 400 for an unknown style', async () => {
    const res = await request(app)
      .put('/api/artist/profile')
      .set('Cookie', artistCookie)
      .send({ ...validProfile, styleIds: [999_999_999] });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual({ styleIds: 'unknown_style' });
  });

  it('returns 400 for an invalid half-day or a text too long', async () => {
    const res = await request(app)
      .put('/api/artist/profile')
      .set('Cookie', artistCookie)
      .send({ ...validProfile, workingSlots: ['MON_NIGHT'], city: 'x'.repeat(101) });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual({ 'workingSlots.0': 'invalid_availability', city: 'too_long' });
  });
});

describe('PUT /api/artist/profile/portrait', () => {
  it('stores a resized WebP copy and returns its link', async () => {
    const res = await request(app)
      .put('/api/artist/profile/portrait')
      .set('Cookie', artistCookie)
      .attach('portrait', photo, 'photo.jpg');

    expect(res.status).toBe(200);
    const [stored] = vi.mocked(uploadFiles).mock.lastCall![0];
    expect(stored.key).toMatch(/^portraits\/[0-9a-f-]{36}\.webp$/);
    expect(stored.contentType).toBe('image/webp');
    const { width, height, format } = await sharp(stored.content).metadata();
    expect({ width, height, format }).toEqual({ width: 1200, height: 800, format: 'webp' });
    expect(res.body).toEqual({ portrait: `https://storage.test/${stored.key}?signed` });
    const saved = await prisma.artist.findUniqueOrThrow({ where: { accountId: artistAccountId } });
    expect(saved.portrait).toBe(stored.key);
  });

  it('deletes the previous photo after a new one is saved', async () => {
    const previous = (await prisma.artist.findUniqueOrThrow({ where: { accountId: artistAccountId } })).portrait;

    const res = await request(app)
      .put('/api/artist/profile/portrait')
      .set('Cookie', artistCookie)
      .attach('portrait', photo, 'photo.jpg');

    expect(res.status).toBe(200);
    expect(deleteFiles).toHaveBeenCalledWith([previous]);
  });

  it('shows the stored photo on the public page through a signed link', async () => {
    const saved = await prisma.artist.findUniqueOrThrow({ where: { accountId: artistAccountId } });

    const res = await request(app).get(`/api/artists/${username}`);

    expect(res.body.portrait).toBe(`https://storage.test/${saved.portrait}?signed`);
    expect(res.body).not.toHaveProperty('address');
  });

  it('returns 400 when the file is not an image', async () => {
    const res = await request(app)
      .put('/api/artist/profile/portrait')
      .set('Cookie', artistCookie)
      .attach('portrait', Buffer.from('not an image'), 'photo.jpg');

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual({ portrait: 'invalid_image' });
    expect(uploadFiles).not.toHaveBeenCalled();
  });

  it('returns 400 without a file', async () => {
    const res = await request(app).put('/api/artist/profile/portrait').set('Cookie', artistCookie);

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual({ portrait: 'required' });
  });

  it('returns 413 for a photo too large', async () => {
    const res = await request(app)
      .put('/api/artist/profile/portrait')
      .set('Cookie', artistCookie)
      .attach('portrait', Buffer.alloc(MAX_IMAGE_BYTES + 1), 'photo.jpg');

    expect(res.status).toBe(413);
    expect(res.body.errors).toEqual({ portrait: 'image_too_large' });
  });
});

describe('usernameSchema', () => {
  it('accepts lowercase letters, digits and inner dashes', () => {
    expect(usernameSchema.parse(' Ren-Tattoo42 ')).toBe('ren-tattoo42');
  });

  it.each([
    ['login', 'reserved_username'],
    ['api', 'reserved_username'],
    ['ab', 'username_too_short'],
    ['ren_tattoo', 'invalid_username'],
    ['-ren', 'invalid_username'],
  ])('refuses %s', (value, code) => {
    const result = usernameSchema.safeParse(value);

    expect(result.error?.issues[0].message).toBe(code);
  });
});
