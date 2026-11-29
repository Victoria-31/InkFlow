import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ArtistProjectDetail } from '@inkflow/shared';
import { updateInternalNote } from '@/request/artist-space';

export function useUpdateInternalNote(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (internalNote: string) => updateInternalNote(id, { internalNote: internalNote }),
    onSuccess: (note) =>
      queryClient.setQueryData<ArtistProjectDetail>(['artistProject', id], (project) =>
        project ? { ...project, internalNote: note.internalNote } : project,
      ),
  });
}
