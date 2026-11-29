import { useMutation, useQueryClient } from '@tanstack/react-query';
import { acceptRequest, declineRequest } from '@/request/artist-space';

export type Decision = 'accept' | 'decline';

type DecisionVariables = { id: number; message: string };

export function useRequestDecision(decision: Decision) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, message }: DecisionVariables) => {
      if (decision === 'accept') {
        return acceptRequest(id, { message: message });
      }
      return declineRequest(id, { message: message });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['artistProjects'] }),
  });
}
