import type { ActivateAccountInput, Invite, LoginResult } from '@inkflow/shared';
import { http } from './http';

export async function getInvite(token: string) {
  const { data } = await http.get<Invite>(`/invites/${token}`);
  return data;
}

export async function activateInvite(token: string, input: ActivateAccountInput) {
  const { data } = await http.post<LoginResult>(`/invites/${token}`, input);
  return data;
}
