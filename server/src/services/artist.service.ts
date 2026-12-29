import type { ArtistDashboard, PublicArtist } from '@inkflow/shared';
import { HttpError } from '../errors/http-error.js';
import * as appointmentRepository from '../repositories/appointment.repository.js';
import * as artistRepository from '../repositories/artist.repository.js';
import * as tagRepository from '../repositories/tag.repository.js';

export async function getPublicArtist(username: string): Promise<PublicArtist> {
  const artist = await artistRepository.findPublicProfileByUsername(username);
  if (!artist) {
    throw new HttpError(404, 'artist_not_found');
  }
  const styles = await tagRepository.findAll();

  // Explicit list: only these fields leave the API
  return {
    username: artist.username,
    firstName: artist.account.firstName,
    lastName: artist.account.lastName,
    bio: artist.bio,
    city: artist.city,
    portrait: artist.portrait,
    workingSlots: artist.workingSlots,
    specialties: artist.tags.map(({ tag }) => tag),
    styles,
  };
}

export async function getArtistDashboard(accountId: number): Promise<ArtistDashboard> {
  const [artist, appointment] = await Promise.all([
    artistRepository.findUsernameByAccountId(accountId),
    appointmentRepository.findNextConfirmedForArtist(accountId, new Date()),
  ]);
  if (!artist) {
    throw new HttpError(404, 'artist_not_found');
  }

  return {
    username: artist.username,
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
