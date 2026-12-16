import { useMutation } from '@tanstack/react-query';
import { resendInvite } from '@/request/artist-space';

export function useResendInvite(id: number) {
  return useMutation({ mutationFn: () => resendInvite(id) });
}
