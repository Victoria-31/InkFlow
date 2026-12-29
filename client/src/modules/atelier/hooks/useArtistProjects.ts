import { useQuery } from '@tanstack/react-query';
import { getArtistProjects } from '@/request/artist-space';

export function useArtistProjects() {
  return useQuery({ queryKey: ['artistProjects'], queryFn: getArtistProjects });
}
