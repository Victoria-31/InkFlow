import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import { formatBudget, formatSlot } from '@/utils/format';
import { toRequest } from '../project-request-form';
import { ReferenceThumbnails } from '../components/ReferenceThumbnails';
import { FieldError } from '@/components/ui/FieldError';
import type { StepProps } from './types';

export function ReviewStep({ artist, values, errors, errorText, update }: StepProps) {
  const { t, i18n } = useTranslation();
  const none = t('common.notSpecified');
  const styles = artist.allStyles.filter((style) => values.styleIds.includes(style.id)).map((style) => style.name);
  const budget = formatBudget(t, i18n.language, toRequest(values));
  const slots = values.availability.map((slot) => formatSlot(t, slot));
  if (values.flexibleSchedule) slots.push(t('common.flexibleSchedule'));

  const rows = [
    [t('request.review.bodyArea'), `${values.bodyArea} · ${values.size}`],
    [t('request.review.styles'), styles.join(' · ') || none],
    [t('request.review.budget'), budget],
    [t('request.review.availability'), slots.join(', ')],
  ];

  return (
    <>
      <section aria-labelledby="review-project" className="flex flex-col gap-4 rounded-xl bg-card p-5">
        <h2 id="review-project" className="eyebrow">
          {t('request.review.projectTitle')}
        </h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t pt-4 text-body whitespace-pre-line text-muted-foreground">{values.description}</p>
        <ReferenceThumbnails references={values.references} />
      </section>

      <div className="text-body">
        <p className="font-semibold">
          {values.firstName} {values.lastName}
        </p>
        <p className="text-muted-foreground">{values.email}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label className="items-start leading-snug font-normal">
          <Checkbox
            className="mt-1"
            checked={values.consent}
            onChange={(event) => update({ consent: event.target.checked })}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
          />
          {t('request.review.consent', { name: artist.firstName })}
        </Label>
        <FieldError id="consent-error" message={errorText('consent')} />
        <p className="text-small text-muted-foreground">
          {t('request.review.privacy')}{' '}
          <Link to="/privacy" target="_blank" className="underline underline-offset-2 hover:text-foreground">
            {t('request.review.privacyLink')}
          </Link>
        </p>
      </div>
    </>
  );
}
