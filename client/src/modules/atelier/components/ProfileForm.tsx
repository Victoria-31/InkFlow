import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { MAX_BIO_LENGTH, type ArtistProfile, type ArtistProfileInput, type FieldErrors } from '@inkflow/shared';
import { AvailabilityGrid } from '@/components/ui/AvailabilityGrid';
import { Button } from '@/components/ui/Button';
import { ChoicePill } from '@/components/ui/ChoicePill';
import { FieldError } from '@/components/ui/FieldError';
import { StyleList } from '@/components/ui/StyleList';
import { TextField } from '@/components/ui/TextField';
import { getProblem } from '@/request/http';
import { toggle } from '@/utils/toggle';
import { useUpdateArtistProfile } from '../hooks/useUpdateArtistProfile';
import { PortraitEditor } from './PortraitEditor';

function toValues(profile: ArtistProfile): ArtistProfileInput {
  return {
    city: profile.city ?? '',
    address: profile.address ?? '',
    bio: profile.bio ?? '',
    workingSlots: profile.workingSlots,
    styleIds: profile.styleIds,
  };
}

export function ProfileForm({ profile }: { profile: ArtistProfile }) {
  const { t } = useTranslation();
  const mutation = useUpdateArtistProfile();
  const [values, setValues] = useState(() => toValues(profile));
  const fieldErrors: FieldErrors = (mutation.error && getProblem(mutation.error)?.errors) || {};
  const errorText = (field: string) => (fieldErrors[field] ? t(`errors.${fieldErrors[field]}`) : undefined);
  const hasGenericError = mutation.isError && Object.keys(fieldErrors).length === 0;
  const stylesError = errorText('styleIds');
  const artistStyles = profile.allStyles.filter((style) => values.styleIds.includes(style.id));

  function update(patch: Partial<ArtistProfileInput>) {
    setValues({ ...values, ...patch });
    mutation.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate(values);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-12 lg:grid-cols-2 lg:items-start">
      <section aria-labelledby="preview-title" className="flex w-full max-w-md flex-col gap-4 lg:sticky lg:top-8 lg:max-w-none">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 id="preview-title" className="font-serif text-title">
            {t('profile.preview')}
          </h2>
          <Link
            to={`/${profile.username}`}
            className="inline-flex items-center gap-1 rounded-sm whitespace-nowrap text-body text-primary-light underline-offset-4 hover:underline"
          >
            {t('profile.viewPage')} <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <PortraitEditor
          portrait={profile.portrait}
          firstName={profile.firstName}
          lastName={profile.lastName}
          city={values.city.trim() || null}
        />
        <StyleList styles={artistStyles} />
        {values.bio.trim() && <p className="line-clamp-4 text-body text-muted-foreground">{values.bio}</p>}
      </section>

      <div className="flex flex-col gap-12">
        <section aria-labelledby="public-page-title" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 id="public-page-title" className="font-serif text-title">
              {t('profile.pageSection')}
            </h2>
            <p className="text-body text-muted-foreground">{t('profile.pageSectionHint')}</p>
          </div>
          <TextField
            id="city"
            label={t('profile.city')}
            value={values.city}
            onChange={(city) => update({ city })}
            error={errorText('city')}
            autoComplete="address-level2"
          />
          <TextField
            id="bio"
            label={t('profile.bio')}
            value={values.bio}
            onChange={(bio) => update({ bio })}
            error={errorText('bio')}
            multiline
            maxLength={MAX_BIO_LENGTH}
          />
          <fieldset aria-describedby={stylesError ? 'styles-error' : undefined} className="flex flex-col gap-2">
            <legend className="mb-2 text-body font-medium">{t('common.styles')}</legend>
            <div className="flex flex-wrap gap-2">
              {profile.allStyles.map((style) => (
                <ChoicePill
                  key={style.id}
                  label={style.name}
                  checked={values.styleIds.includes(style.id)}
                  onChange={() => update({ styleIds: toggle(values.styleIds, style.id) })}
                  invalid={Boolean(stylesError)}
                />
              ))}
            </div>
            <FieldError id="styles-error" message={stylesError} />
          </fieldset>
        </section>

        <section aria-labelledby="studio-title" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 id="studio-title" className="font-serif text-title">
              {t('profile.studioSection')}
            </h2>
            <p className="text-body text-muted-foreground">{t('profile.studioSectionHint')}</p>
          </div>
          <TextField
            id="address"
            label={t('profile.address')}
            value={values.address}
            onChange={(address) => update({ address })}
            error={errorText('address')}
            autoComplete="street-address"
          />
          <fieldset aria-describedby="working-slots-hint" className="flex flex-col gap-2">
            <legend className="mb-2 text-body font-medium">{t('profile.workingSlots')}</legend>
            <p id="working-slots-hint" className="text-small text-muted-foreground">
              {t('profile.workingSlotsHint')}
            </p>
            <AvailabilityGrid
              selectedSlots={values.workingSlots}
              onToggle={(slot) => update({ workingSlots: toggle(values.workingSlots, slot) })}
            />
          </fieldset>
        </section>

        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t bg-background px-4 py-3 sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:border-t-0 lg:bg-transparent lg:p-0">
          <p role="status" className="text-body text-muted-foreground">
            {mutation.isSuccess && t('profile.saved')}
          </p>
          <div role="alert">{hasGenericError && <p className="text-body text-destructive">{t('common.genericError')}</p>}</div>
          <Button type="submit" disabled={mutation.isPending}>
            {t('profile.save')}
          </Button>
        </div>
      </div>
    </form>
  );
}
