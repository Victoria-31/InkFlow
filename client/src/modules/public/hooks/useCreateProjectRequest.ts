import { useMutation } from '@tanstack/react-query';
import type { ProjectRequest } from '@inkflow/shared';
import { createProjectRequest } from '@/request/artists';

type NewRequest = { request: ProjectRequest; images: File[] };

export function useCreateProjectRequest(username: string) {
  return useMutation({ mutationFn: ({ request, images }: NewRequest) => createProjectRequest(username, request, images) });
}
