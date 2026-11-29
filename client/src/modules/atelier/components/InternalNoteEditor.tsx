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
      <section aria-labelledby="internal-note" className="flex flex-col gap-3 border-l-2 border-primary-light bg-card p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="internal-note" className="text-body font-semibold">
              {t('projectSheet.noteTitle')}
            </h2>
            <p className="text-small text-muted-foreground">{t('projectSheet.notePrivate')}</p>
          </div>
          <Button variant="link" size="sm" className="h-auto px-0 text-small" onClick={startEditing}>
            {note ? t('projectSheet.editNote') : t('projectSheet.addNote')}
          </Button>
        </div>
        {note ? (
          <p className="text-body whitespace-pre-line">{note}</p>
        ) : (
          <p className="text-body text-muted-foreground">{t('projectSheet.noNote')}</p>
        )}
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border-l-2 border-primary-light bg-card p-4">
      <TextField
        id="internal-note-field"
        label={t('projectSheet.noteTitle')}
        hint={t('projectSheet.notePrivate')}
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
