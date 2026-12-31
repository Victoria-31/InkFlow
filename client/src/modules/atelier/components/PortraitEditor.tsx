import { useState, type ChangeEvent, type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera } from 'lucide-react';
import { IMAGE_TYPES } from '@inkflow/shared';
import { ArtistHero } from '@/components/ui/ArtistHero';
import { FieldError } from '@/components/ui/FieldError';
import { getProblem } from '@/request/http';
import { findImageError } from '@/utils/image';
import { useUpdateArtistPortrait } from '../hooks/useUpdateArtistPortrait';

type PortraitEditorProps = Omit<ComponentProps<typeof ArtistHero>, 'titleTag' | 'children'>;

export function PortraitEditor(hero: PortraitEditorProps) {
  const { t } = useTranslation();
  const mutation = useUpdateArtistPortrait();
  const [rejection, setRejection] = useState<string>();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const error = findImageError(file);
    setRejection(error);
    if (!error) mutation.mutate(file);
  }

  const errorCode = rejection ?? (mutation.error && getProblem(mutation.error)?.errors?.portrait);
  let errorMessage;
  if (errorCode) {
    errorMessage = t(`errors.${errorCode}`);
  } else if (mutation.isError) {
    errorMessage = t('common.genericError');
  }

  return (
    <div className="flex flex-col gap-2">
      <ArtistHero titleTag="p" {...hero}>
        <input
          id="portrait"
          type="file"
          accept={IMAGE_TYPES.join(',')}
          onChange={handleChange}
          disabled={mutation.isPending}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? 'portrait-error' : undefined}
          className="peer sr-only"
        />
        <label
          htmlFor="portrait"
          className="absolute top-4 right-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-background/80 px-4 text-body font-medium backdrop-blur peer-focus-visible:ring-3 peer-focus-visible:ring-ring peer-disabled:cursor-wait peer-disabled:opacity-60 hover:bg-background"
        >
          <Camera aria-hidden="true" className="size-4" />
          {hero.portrait ? t('profile.changePortrait') : t('profile.addPortrait')}
        </label>
      </ArtistHero>
      <p role="status" className="text-small text-muted-foreground">
        {mutation.isPending && t('profile.portraitSending')}
        {mutation.isSuccess && !rejection && t('profile.portraitSaved')}
      </p>
      <div role="alert">
        <FieldError id="portrait-error" message={errorMessage} />
      </div>
    </div>
  );
}
