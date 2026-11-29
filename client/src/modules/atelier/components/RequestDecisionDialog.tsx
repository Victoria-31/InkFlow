import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TextField } from '@/components/ui/TextField';
import { getProblem } from '@/request/http';
import { useRequestDecision, type Decision } from '../hooks/useRequestDecision';

type RequestDecisionDialogProps = { decision: Decision; requestId: number; name: string };

export function RequestDecisionDialog({ decision, requestId, name }: RequestDecisionDialogProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const mutation = useRequestDecision(decision);
  const isAccept = decision === 'accept';

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setMessage('');
      mutation.reset();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate(
      { id: requestId, message: message },
      {
        onSuccess: () => {
          const notice = t(`requests.${decision}.done`, { name: name });
          navigate('/artist/requests', { state: { notice: notice } });
        },
      },
    );
  }

  let errorMessage;
  if (mutation.error) {
    errorMessage = getProblem(mutation.error)?.status === 409 ? t('requests.alreadyHandled') : t('common.genericError');
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant={isAccept ? 'default' : 'outline'} size="lg" />}>
        {t(`requests.${decision}.button`)}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>{t(`requests.${decision}.title`, { name: name })}</DialogTitle>
            <DialogDescription>{t(`requests.${decision}.text`, { name: name })}</DialogDescription>
          </DialogHeader>
          <TextField
            id={`${decision}-message`}
            label={t('requests.messageLabel')}
            hint={t(`requests.${decision}.hint`)}
            value={message}
            onChange={setMessage}
            multiline
            maxLength={1000}
          />
          {errorMessage && (
            <p role="alert" className="text-body text-destructive">
              {errorMessage}
            </p>
          )}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="ghost" size="lg" />}>{t('common.cancel')}</DialogClose>
            <Button type="submit" variant={isAccept ? 'default' : 'destructive'} size="lg" disabled={mutation.isPending}>
              {t(`requests.${decision}.confirm`)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
