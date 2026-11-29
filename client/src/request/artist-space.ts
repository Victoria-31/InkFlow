import type {
  ArtistProjectDetail,
  ArtistProjectListItem,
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
