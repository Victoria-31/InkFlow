import { useState, type FormEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { activateAccountSchema, validate, type ActivateAccountInput, type FieldErrors, type Invite } from '@inkflow/shared';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { TextField } from '@/components/ui/TextField';
import { HOME_PATHS } from '@/routing/home-paths';
import { useNewScreen } from '@/hooks/useNewScreen';
import { getProblem } from '@/request/http';
import { useActivateInvite } from '../hooks/useActivateInvite';
import { useInvite } from '../hooks/useInvite';

const emptyPasswords: ActivateAccountInput = { password: '', passwordConfirmation: '' };

export function InvitePage() {
  const { t } = useTranslation();
  const { token = '' } = useParams();
  const { data: invite, isPending, error } = useInvite(token);
  const headingRef = useNewScreen<HTMLHeadingElement>({ active: !isPending });

  let content;
  if (isPending) {
    content = <p role="status">{t('common.loading')}</p>;
  } else if (error) {
    const status = getProblem(error)?.status;
    let kind = 'error';
    if (status === 410) {
      kind = 'expired';
    } else if (status === 404) {
      kind = 'invalid';
    }
    content = (
      <>
        <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
          {t(`invite.${kind}Title`)}
        </h1>
        <p className="text-body text-muted-foreground">{t(`invite.${kind}Text`)}</p>
        {kind === 'invalid' && (
          <Link to="/login" className="text-body font-semibold text-primary-light underline-offset-4 hover:underline">
            {t('login.submit')}
          </Link>
        )}
      </>
    );
  } else {
    content = <InviteForm token={token} invite={invite} headingRef={headingRef} />;
  }

  return <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-6 px-4 py-16">{content}</main>;
}

type InviteFormProps = { token: string; invite: Invite; headingRef: RefObject<HTMLHeadingElement | null> };

function InviteForm({ token, invite, headingRef }: InviteFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const activateMutation = useActivateInvite(token);
  const [values, setValues] = useState(emptyPasswords);
  const [errors, setErrors] = useState<FieldErrors>({});

  function update(field: keyof ActivateAccountInput, value: string) {
    setValues({ ...values, [field]: value });
    setErrors(Object.fromEntries(Object.entries(errors).filter(([key]) => key !== field)));
    activateMutation.reset();
  }

  const errorText = (field: keyof ActivateAccountInput) => (errors[field] ? t(`errors.${errors[field]}`) : undefined);

  function showErrors(fieldErrors: FieldErrors) {
    flushSync(() => setErrors(fieldErrors));
    document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validate(activateAccountSchema, values);
    if (!result.success) {
      showErrors(result.errors);
      return;
    }
    setErrors({});
    activateMutation.mutate(result.data, {
      onSuccess: ({ role }) => navigate(HOME_PATHS[role], { replace: true }),
      onError: (error) => {
        const fieldErrors = getProblem(error)?.errors;
        if (fieldErrors) showErrors(fieldErrors);
      },
    });
  }

  let formError: string | undefined;
  if (activateMutation.isError) {
    const problem = getProblem(activateMutation.error);
    if (problem?.status === 409) formError = t('invite.accountExists');
    else if (problem?.status === 404 || problem?.status === 410) formError = t('invite.invalidTitle');
    else if (!problem?.errors) formError = t('common.genericError');
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="eyebrow">{t('invite.eyebrow', { artist: invite.artistName })}</p>
        <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
          {t('invite.title', { name: invite.firstName })}
        </h1>
        <p className="text-body text-muted-foreground">
          {t('invite.intro', { bodyArea: invite.bodyArea, artist: invite.artistName })}
        </p>
      </div>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t('login.email')}</Label>
          <Input id="email" type="email" value={invite.email} readOnly className="h-11 bg-muted dark:bg-muted" />
        </div>
        <TextField
          id="password"
          type="password"
          autoComplete="new-password"
          label={t('login.password')}
          hint={t('invite.passwordHint')}
          value={values.password}
          onChange={(value) => update('password', value)}
          error={errorText('password')}
        />
        <TextField
          id="passwordConfirmation"
          type="password"
          autoComplete="new-password"
          label={t('invite.passwordConfirmation')}
          value={values.passwordConfirmation}
          onChange={(value) => update('passwordConfirmation', value)}
          error={errorText('passwordConfirmation')}
        />
        {formError && (
          <p role="alert" className="text-body text-destructive">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" disabled={activateMutation.isPending}>
          {activateMutation.isPending ? t('invite.submitting') : t('invite.submit')}
        </Button>
      </form>
    </>
  );
}
