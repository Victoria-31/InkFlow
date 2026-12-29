import { useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { messageSchema, validate } from '@inkflow/shared';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { usePostMessage, useThread } from '@/hooks/useThread';
import { cn } from '@/utils/cn';
import type { ProjectSpace } from '@/request/messages';

type MessageThreadProps = {
  space: ProjectSpace;
  projectId: number;
  notice?: ReactNode;
};

export function MessageThread({ space, projectId, notice }: MessageThreadProps) {
  const { t, i18n } = useTranslation();
  const { data: thread, isPending, isError } = useThread(space, projectId);
  const postMutation = usePostMessage(space, projectId);
  const [content, setContent] = useState('');
  const [error, setError] = useState<string>();
  const dateFormat = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' });

  if (isPending) {
    return <p role="status">{t('common.loading')}</p>;
  }
  if (isError) {
    return <p role="alert">{t('common.genericError')}</p>;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validate(messageSchema, { content: content });
    if (!result.success) {
      setError(t(`errors.${result.errors.content}`));
      return;
    }
    setError(undefined);
    postMutation.mutate({ content: result.data.content }, { onSuccess: () => setContent('') });
  }

  let messages;
  if (thread.messages.length === 0) {
    messages = <p className="p-4 text-body text-muted-foreground">{t('thread.empty')}</p>;
  } else {
    messages = (
      <ol className="flex flex-col gap-4 p-4">
        {thread.messages.map((message) => (
          <li key={message.id} className={cn('flex flex-col gap-1', message.isMine ? 'ml-12 items-end' : 'mr-12 items-start')}>
            <p
              className={cn(
                'rounded-xl px-4 py-2 text-body whitespace-pre-line',
                message.isMine ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted',
              )}
            >
              {message.content}
            </p>
            <p className="text-small text-muted-foreground">
              {message.isMine ? t('thread.you') : message.authorName} ·{' '}
              <time dateTime={message.createdAt}>{dateFormat.format(new Date(message.createdAt))}</time>
            </p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <section aria-labelledby="thread-title" className="rounded-lg border bg-card">
      <h2 id="thread-title" className="border-b p-4 text-body font-semibold">
        {t('thread.title')}
      </h2>
      {notice && <div className="px-4 pt-4">{notice}</div>}
      {messages}
      {thread.isOpen ? (
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-2 border-t p-4">
          <TextField
            id="message"
            label={t('thread.messageLabel')}
            hideLabel
            placeholder={t('thread.messagePlaceholder')}
            value={content}
            onChange={(value) => {
              setContent(value);
              setError(undefined);
            }}
            error={error}
            multiline
            rows={2}
            maxLength={2000}
          />
          {postMutation.isError && (
            <p role="alert" className="text-body text-destructive">
              {t('common.genericError')}
            </p>
          )}
          <Button type="submit" size="lg" className="self-end" disabled={postMutation.isPending}>
            {t('thread.send')}
          </Button>
        </form>
      ) : (
        <p className="border-t p-4 text-body text-muted-foreground">{t('thread.closed')}</p>
      )}
    </section>
  );
}
