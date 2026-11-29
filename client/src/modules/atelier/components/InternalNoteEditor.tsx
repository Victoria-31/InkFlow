import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useUpdateInternalNote } from '../hooks/useUpdateInternalNote';

export function InternalNoteEditor({ projectId, note }: { projectId: number; note: string }) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(note);
  const mutation = useUpdateInternalNote(projectId);

  function startEditing() {
    setDraft(note);
    mutation.reset();
    setIsEditing(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate(draft, { onSuccess: () => setIsEditing(false) });
  }

  if (!isEditing) {
    return (
      <section aria-labelledby="internal-note" className="flex flex-col gap-2 rounded-lg bg-primary/20 p-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="internal-note" className="text-small text-primary-light">
            {t('projectSheet.noteTitle')}
          </h2>
          <Button variant="link" size="sm" className="h-auto px-0" onClick={startEditing}>
            {note ? t('projectSheet.editNote') : t('projectSheet.addNote')}
          </Button>
        </div>
        {note && <p className="text-body whitespace-pre-line">{note}</p>}
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-lg bg-primary/20 p-4">
      <TextField
        id="internal-note-field"
        label={t('projectSheet.noteTitle')}
        value={draft}
        onChange={setDraft}
        multiline
        maxLength={5000}
      />
      {mutation.isError && (
        <p role="alert" className="text-body text-destructive">
          {t('common.genericError')}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {t('projectSheet.saveNote')}
        </Button>
      </div>
    </form>
  );
}
