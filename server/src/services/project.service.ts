import type {
  ArtistProjectDetail,
  ArtistProjectListItem,
  ClientProjectDetail,
  ClientProjectListItem,
  InternalNote,
  ProjectStatus,
} from '@inkflow/shared';
import { HttpError } from '../errors/http-error.js';
import * as projectRepository from '../repositories/project.repository.js';
import { getFileUrl } from '../utils/storage.js';

type ArtistProjectRow = Awaited<ReturnType<typeof projectRepository.findAllForArtist>>[number];
type ClientProjectRow = Awaited<ReturnType<typeof projectRepository.findAllForClient>>[number];

// Explicit list: only these fields leave the API
function toArtistListItem(project: ArtistProjectRow): ArtistProjectListItem {
  return {
    id: project.id,
    status: project.status,
    createdAt: project.createdAt.toISOString(),
    firstName: project.prospectFirstName,
    lastName: project.prospectLastName,
    bodyArea: project.bodyArea,
    styles: project.tags.map(({ tag }) => tag),
    budgetMin: project.clientBudgetMin?.toNumber() ?? null,
    budgetMax: project.clientBudgetMax?.toNumber() ?? null,
    description: project.clientNote,
    hasValidatedSketch: project.sketches.length > 0,
  };
}

export async function listArtistProjects(accountId: number, status?: ProjectStatus): Promise<ArtistProjectListItem[]> {
  const projects = await projectRepository.findAllForArtist(accountId, status);
  return projects.map(toArtistListItem);
}

// Same 404 as a missing project: never reveal that it exists
export async function getArtistProject(projectId: number, accountId: number): Promise<ArtistProjectDetail> {
  const project = await projectRepository.findForArtist(projectId, accountId);
  if (!project) {
    throw new HttpError(404, 'project_not_found');
  }
  const references = await Promise.all(project.references.map(async ({ id, file }) => ({ id, url: await getFileUrl(file) })));
  return {
    ...toArtistListItem(project),
    email: project.prospectEmail,
    size: project.size,
    availability: project.clientAvailability,
    flexibleSchedule: project.clientFlexibleSchedule,
    internalNote: project.internalNote ?? '',
    hasPendingInvite: project.inviteTokenHash !== null,
    references,
  };
}

export async function updateInternalNote(projectId: number, accountId: number, note: InternalNote): Promise<InternalNote> {
  const count = await projectRepository.updateInternalNote(projectId, accountId, note.internalNote);
  if (count === 0) {
    throw new HttpError(404, 'project_not_found');
  }
  return { internalNote: note.internalNote };
}

function toClientListItem(project: ClientProjectRow): ClientProjectListItem {
  return {
    id: project.id,
    status: project.status,
    createdAt: project.createdAt.toISOString(),
    artistName: project.artist.account.firstName,
    bodyArea: project.bodyArea,
  };
}

export async function listClientProjects(accountId: number): Promise<ClientProjectListItem[]> {
  const projects = await projectRepository.findAllForClient(accountId);
  return projects.map(toClientListItem);
}

export async function getClientProject(projectId: number, accountId: number): Promise<ClientProjectDetail> {
  const project = await projectRepository.findForClient(projectId, accountId);
  if (!project) {
    throw new HttpError(404, 'project_not_found');
  }
  return { ...toClientListItem(project), size: project.size, description: project.clientNote };
}
