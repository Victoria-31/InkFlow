import { useQuery } from '@tanstack/react-query';
import { getInvite } from '@/request/invites';

export function useInvite(token: string) {
  // No retry: an unknown or expired link will not change
  return useQuery({ queryKey: ['invite', token], queryFn: () => getInvite(token), retry: false });
}
