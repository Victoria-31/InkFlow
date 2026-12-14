import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MessageInput } from '@inkflow/shared';
import { getThread, postMessage, type ProjectSpace } from '@/request/messages';

export function useThread(space: ProjectSpace, id: number) {
  return useQuery({ queryKey: ['thread', space, id], queryFn: () => getThread(space, id) });
}

export function usePostMessage(space: ProjectSpace, id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: MessageInput) => postMessage(space, id, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['thread', space, id] }),
  });
}
