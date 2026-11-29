import { useQuery } from '@tanstack/react-query';
import { getClientProject } from '@/request/client-space';

export function useClientProject(id: number) {
  // No retry: a 404 will not change
  return useQuery({ queryKey: ['clientProject', id], queryFn: () => getClientProject(id), retry: false });
}
