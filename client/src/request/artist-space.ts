import type {
  ArtistDashboard,
  ArtistPortrait,
  ArtistProfile,
  ArtistProfileInput,
  ArtistProjectDetail,
  ArtistProjectListItem,
  InternalNote,
  ProjectSummary,
  RequestDecisionInput,
} from '@inkflow/shared';
import { http } from './http';

export async function getArtistDashboard() {
  const { data } = await http.get<ArtistDashboard>('/artist/dashboard');
  return data;
}

export async function getArtistProjects() {
  const { data } = await http.get<ArtistProjectListItem[]>('/artist/projects');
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

export async function getArtistProfile() {
  const { data } = await http.get<ArtistProfile>('/artist/profile');
  return data;
}

export async function updateArtistProfile(profile: ArtistProfileInput) {
  const { data } = await http.put<ArtistProfile>('/artist/profile', profile);
  return data;
}

export async function updateArtistPortrait(file: File) {
  const form = new FormData();
  form.append('portrait', file);
  const { data } = await http.put<ArtistPortrait>('/artist/profile/portrait', form);
  return data;
}
