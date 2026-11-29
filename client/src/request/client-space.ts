import type { ClientProjectDetail, ClientProjectListItem } from '@inkflow/shared';
import { http } from './http';

export async function getClientProjects() {
  const { data } = await http.get<ClientProjectListItem[]>('/client/projects');
  return data;
}

export async function getClientProject(id: number) {
  const { data } = await http.get<ClientProjectDetail>(`/client/projects/${id}`);
  return data;
}
