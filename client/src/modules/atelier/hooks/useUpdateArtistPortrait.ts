import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ArtistProfile } from '@inkflow/shared';
import { updateArtistPortrait } from '@/request/artist-space';
import { ARTIST_PROFILE_KEY } from './useArtistProfile';

export function useUpdateArtistPortrait() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateArtistPortrait,
    onSuccess: ({ portrait }) =>
      queryClient.setQueryData<ArtistProfile>(ARTIST_PROFILE_KEY, (profile) => profile && { ...profile, portrait }),
  });
}
