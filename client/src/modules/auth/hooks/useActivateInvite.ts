import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ActivateAccountInput } from '@inkflow/shared';
import { activateInvite } from '@/request/invites';

export function useActivateInvite(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ActivateAccountInput) => activateInvite(token, input),
    onSuccess: () => queryClient.removeQueries({ queryKey: ['currentAccount'] }),
  });
}
