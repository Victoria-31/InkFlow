import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { useResendInvite } from '../hooks/useResendInvite';

type PendingInviteProps = { projectId: number; name: string; email: string };

export function PendingInvite({ projectId, name, email }: PendingInviteProps) {
  const { t } = useTranslation();
  const mutation = useResendInvite(projectId);

  return (
    <div className="flex flex-col gap-1 rounded-lg bg-background p-4">
      <p className="text-body">{t('projectSheet.invitePending', { name })}</p>
      <p className="text-small text-muted-foreground">{t('projectSheet.inviteHint')}</p>
      <Button variant="link" className="self-start px-0" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
        {t('projectSheet.resendInvite')}
      </Button>
      <p role="status" className="text-small text-muted-foreground empty:hidden">
        {mutation.isSuccess && t('projectSheet.inviteSent', { email })}
      </p>
      {mutation.isError && (
        <p role="alert" className="text-body text-destructive">
          {t('common.genericError')}
        </p>
      )}
    </div>
  );
}
