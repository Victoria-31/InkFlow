import { randomUUID } from 'node:crypto';
import type { ProjectRequest } from '@inkflow/shared';
import { newRequestEmail } from '../emails/request-emails.js';
import { HttpError } from '../errors/http-error.js';
import * as artistRepository from '../repositories/artist.repository.js';
import * as projectRepository from '../repositories/project.repository.js';
import * as tagRepository from '../repositories/tag.repository.js';
import { detectImageType } from '../utils/image-type.js';
import { sendWithoutFailing } from '../utils/send-without-failing.js';
import { deleteFiles, uploadFiles, type StoredFile } from '../utils/storage.js';

function toStoredFile(content: Buffer): StoredFile {
  const type = detectImageType(content);
  if (!type) {
    throw new HttpError(400, 'validation_error', { references: 'invalid_image' });
  }
  return { key: `references/${randomUUID()}.${type.extension}`, content, contentType: type.contentType };
}

async function saveRequest(artistId: number, request: ProjectRequest, files: StoredFile[]) {
  const keys = files.map((file) => file.key);
  try {
    await uploadFiles(files);
    return await projectRepository.createRequest(artistId, request, keys);
  } catch (error) {
    if (keys.length > 0) {
      await deleteFiles(keys).catch(console.error);
    }
    throw error;
  }
}

export async function createProjectRequest(username: string, request: ProjectRequest, images: Buffer[]) {
  const artist = await artistRepository.findByUsername(username);
  if (!artist) {
    throw new HttpError(404, 'artist_not_found');
  }

  // The form only shows the artist's working half-days; the API enforces it too
  const workingSlots = new Set(artist.workingSlots);
  if (request.availability.some((slot) => !workingSlots.has(slot))) {
    throw new HttpError(400, 'validation_error', { availability: 'not_working_slot' });
  }

  // Styles are optional; an empty list passes this check
  const styleIds = [...new Set(request.styleIds)];
  if ((await tagRepository.countByIds(styleIds)) !== styleIds.length) {
    throw new HttpError(400, 'validation_error', { styleIds: 'unknown_style' });
  }

  const files = images.map(toStoredFile);
  const project = await saveRequest(artist.id, { ...request, styleIds }, files);
  void sendWithoutFailing(newRequestEmail(artist.account, `${request.firstName} ${request.lastName}`, project.id));
  return project;
}
