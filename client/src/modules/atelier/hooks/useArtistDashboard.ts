import { useQuery } from '@tanstack/react-query';
import { getArtistDashboard } from '@/request/artist-space';

export function useArtistDashboard() {
  return useQuery({ queryKey: ['artistDashboard'], queryFn: getArtistDashboard });
}
