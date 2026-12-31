import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateArtistProfile } from '@/request/artist-space';
import { ARTIST_PROFILE_KEY } from './useArtistProfile';

export function useUpdateArtistProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateArtistProfile,
    onSuccess: (profile) => queryClient.setQueryData(ARTIST_PROFILE_KEY, profile),
  });
}
