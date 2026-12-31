import { useQuery } from '@tanstack/react-query';
import { getArtistProfile } from '@/request/artist-space';

export const ARTIST_PROFILE_KEY = ['artistProfile'];

export function useArtistProfile() {
  return useQuery({ queryKey: ARTIST_PROFILE_KEY, queryFn: getArtistProfile, staleTime: 5 * 60 * 1000 });
}
