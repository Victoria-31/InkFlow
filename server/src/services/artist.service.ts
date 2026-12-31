import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import type { ArtistDashboard, ArtistPortrait, ArtistProfile, ArtistProfileUpdate, PublicArtist, Style } from '@inkflow/shared';
import { HttpError } from '../errors/http-error.js';
import * as appointmentRepository from '../repositories/appointment.repository.js';
import * as artistRepository from '../repositories/artist.repository.js';
import * as tagRepository from '../repositories/tag.repository.js';
import { detectImageType } from '../utils/image-type.js';
import { deleteFiles, getFileUrl, uploadFiles } from '../utils/storage.js';

const PORTRAIT_SIZE = 1200;
const MAX_INPUT_PIXELS = 40_000_000;

type ProfileRow = NonNullable<Awaited<ReturnType<typeof artistRepository.findProfileByAccountId>>>;

// The demo artist's portrait is a static file of the site, not a stored file
function isStoredFile(portrait: string) {
  return !portrait.startsWith('/');
}

async function toPortraitUrl(portrait: string | null) {
  if (!portrait || !isStoredFile(portrait)) {
    return portrait;
  }
  return getFileUrl(portrait);
}

export async function getPublicArtist(username: string): Promise<PublicArtist> {
  const artist = await artistRepository.findPublicProfileByUsername(username);
  if (!artist) {
    throw new HttpError(404, 'artist_not_found');
  }
  const allStyles = await tagRepository.findAll();

  // Explicit list: only these fields leave the API
  return {
    username: artist.username,
    firstName: artist.account.firstName,
    lastName: artist.account.lastName,
    bio: artist.bio,
    city: artist.city,
    portrait: await toPortraitUrl(artist.portrait),
    workingSlots: artist.workingSlots,
    styles: artist.tags.map(({ tag }) => tag),
    allStyles,
  };
}

export async function getArtistDashboard(accountId: number): Promise<ArtistDashboard> {
  const appointment = await appointmentRepository.findNextConfirmedForArtist(accountId, new Date());

  return {
    nextAppointment: appointment && {
      projectId: appointment.project.id,
      date: appointment.date.toISOString(),
      durationMinutes: appointment.durationMinutes,
      firstName: appointment.project.prospectFirstName,
      lastName: appointment.project.prospectLastName,
      bodyArea: appointment.project.bodyArea,
    },
  };
}

async function toArtistProfile(artist: ProfileRow, allStyles: Style[]): Promise<ArtistProfile> {
  return {
    username: artist.username,
    firstName: artist.account.firstName,
    lastName: artist.account.lastName,
    city: artist.city,
    address: artist.address,
    bio: artist.bio,
    portrait: await toPortraitUrl(artist.portrait),
    workingSlots: artist.workingSlots,
    styleIds: artist.tags.map(({ tagId }) => tagId),
    allStyles,
  };
}

export async function getArtistProfile(accountId: number) {
  const [artist, allStyles] = await Promise.all([artistRepository.findProfileByAccountId(accountId), tagRepository.findAll()]);
  if (!artist) {
    throw new HttpError(404, 'artist_not_found');
  }
  return toArtistProfile(artist, allStyles);
}

export async function updateArtistProfile(accountId: number, profile: ArtistProfileUpdate) {
  const allStyles = await tagRepository.findAll();
  const knownIds = allStyles.map((style) => style.id);
  if (!profile.styleIds.every((id) => knownIds.includes(id))) {
    throw new HttpError(400, 'validation_error', { styleIds: 'unknown_style' });
  }
  const artist = await artistRepository.updateProfile(accountId, profile);
  return toArtistProfile(artist, allStyles);
}

async function resizePortrait(image: Buffer) {
  try {
    return await sharp(image, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize(PORTRAIT_SIZE, PORTRAIT_SIZE, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new HttpError(400, 'validation_error', { portrait: 'invalid_image' });
  }
}

export async function updateArtistPortrait(accountId: number, image: Buffer | undefined): Promise<ArtistPortrait> {
  if (!image) {
    throw new HttpError(400, 'validation_error', { portrait: 'required' });
  }
  if (!detectImageType(image)) {
    throw new HttpError(400, 'validation_error', { portrait: 'invalid_image' });
  }
  const [artist, portrait] = await Promise.all([artistRepository.findPortraitByAccountId(accountId), resizePortrait(image)]);
  if (!artist) {
    throw new HttpError(404, 'artist_not_found');
  }

  const key = `portraits/${randomUUID()}.webp`;
  await uploadFiles([{ key, content: portrait, contentType: 'image/webp' }]);
  try {
    await artistRepository.updatePortrait(accountId, key);
  } catch (error) {
    await deleteFiles([key]).catch(console.error);
    throw error;
  }
  if (artist.portrait && isStoredFile(artist.portrait)) {
    await deleteFiles([artist.portrait]).catch(console.error);
  }
  return { portrait: await getFileUrl(key) };
}
