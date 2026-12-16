import type {
  ArtistProjectDetail,
  ArtistProjectListItem,
  InternalNote,
  ProjectStatus,
  ProjectSummary,
  RequestDecisionInput,
} from '@inkflow/shared';
import { http } from './http';

export async function getArtistProjects(status?: ProjectStatus) {
  const { data } = await http.get<ArtistProjectListItem[]>('/artist/projects', { params: { status } });
  return data;
}

export async function getArtistProject(id: number) {
  const { data } = await http.get<ArtistProjectDetail>(`/artist/projects/${id}`);
  return data;
}

export async function acceptRequest(id: number, decision: RequestDecisionInput) {
  const { data } = await http.post<ProjectSummary>(`/artist/projects/${id}/accept`, decision);
  return data;
}

export async function declineRequest(id: number, decision: RequestDecisionInput) {
  const { data } = await http.post<ProjectSummary>(`/artist/projects/${id}/decline`, decision);
  return data;
}

export async function resendInvite(id: number) {
  await http.post(`/artist/projects/${id}/invite`);
}

export async function updateInternalNote(id: number, note: InternalNote) {
  const { data } = await http.patch<InternalNote>(`/artist/projects/${id}/note`, note);
  return data;
}
