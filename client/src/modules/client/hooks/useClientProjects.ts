import { useQuery } from '@tanstack/react-query';
import { getClientProjects } from '@/request/client-space';

export function useClientProjects() {
  return useQuery({ queryKey: ['clientProjects'], queryFn: getClientProjects });
}
