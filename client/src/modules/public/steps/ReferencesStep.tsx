import { useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ImagePlus } from 'lucide-react';
import { MAX_REFERENCE_MB, MAX_REFERENCES, REFERENCE_TYPES } from '@inkflow/shared';
import { Button } from '@/components/ui/Button';
import { addReferences, type ReferenceFile } from '../project-request-form';
import { FieldError } from './FieldError';
import type { StepProps } from './types';

export function ReferencesStep({ values, errorText, update }: StepProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [rejection, setRejection] = useState<string>();
  const message = rejection ? t(`errors.${rejection}`) : errorText('references');

  function handleAdd(event: ChangeEvent<HTMLInputElement>) {
    const { references, error } = addReferences(values.references, Array.from(event.target.files ?? []));
    event.target.value = '';
    setRejection(error);
    update({ references });
  }

  function handleRemove(removed: ReferenceFile) {
    URL.revokeObjectURL(removed.previewUrl);
    setRejection(undefined);
    update({ references: values.references.filter((reference) => reference !== removed) });
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          id="references"
          type="file"
          multiple
          accept={REFERENCE_TYPES.join(',')}
          onChange={handleAdd}
          aria-invalid={Boolean(message)}
          aria-describedby={message ? 'references-hint references-error' : 'references-hint'}
          className="peer sr-only"
        />
        <label
          htmlFor="references"
          className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-input bg-card p-8 text-body font-medium peer-focus-visible:ring-3 peer-focus-visible:ring-ring hover:border-muted-foreground"
        >
          <ImagePlus aria-hidden="true" className="size-6 text-primary-light" />
          {t('request.references.add')}
        </label>
        <p id="references-hint" className="text-small text-muted-foreground">
          {t('request.references.hint', { count: MAX_REFERENCES, megabytes: MAX_REFERENCE_MB })}
        </p>
        <div role="alert">
          <FieldError id="references-error" message={message} />
        </div>
      </div>

      <p role="status" className="text-small text-muted-foreground">
        {t('request.references.count', { count: values.references.length, total: MAX_REFERENCES })}
      </p>
      <ul className="grid grid-cols-3 items-start gap-4">
        {values.references.map((reference, index) => (
          <li key={reference.previewUrl} className="flex flex-col gap-2">
            <img
              src={reference.previewUrl}
              alt={t('request.references.alt', { number: index + 1 })}
              className="w-full rounded-lg"
            />
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="px-0"
              aria-label={t('request.references.removeLabel', { number: index + 1 })}
              onClick={() => handleRemove(reference)}
            >
              {t('request.references.remove')}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
