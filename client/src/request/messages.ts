import type { Message, MessageInput, Thread } from '@inkflow/shared';
import { http } from './http';

export type ProjectSpace = 'artist' | 'client';

export async function getThread(space: ProjectSpace, id: number) {
  const { data } = await http.get<Thread>(`/${space}/projects/${id}/messages`);
  return data;
}

export async function postMessage(space: ProjectSpace, id: number, input: MessageInput) {
  const { data } = await http.post<Message>(`/${space}/projects/${id}/messages`, input);
  return data;
}
