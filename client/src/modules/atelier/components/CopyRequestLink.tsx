import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

type CopyState = 'idle' | 'copied' | 'failed';

export function CopyRequestLink({ username }: { username: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState<CopyState>('idle');
  useEffect(() => {
    if (state !== 'copied') return;
    const resetTimer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(resetTimer);
  }, [state]);
  const url = `${window.location.origin}/${username}/request`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="flex flex-col items-end gap-2 lg:items-start">
      <Button
        variant="secondary"
        aria-label={t('artistNav.copyLink')}
        onClick={handleCopy}
        className="size-11 px-0 sm:h-10 sm:w-auto sm:px-4"
      >
        {state === 'copied' ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
        <span className="hidden sm:inline">{state === 'copied' ? t('artistNav.copied') : t('artistNav.myLink')}</span>
      </Button>
      <p role="status" className="text-small text-muted-foreground">
        {state === 'copied' && <span className="sr-only">{t('artistNav.linkCopied')}</span>}
        {state === 'failed' && t('artistNav.copyFailed', { url })}
      </p>
    </div>
  );
}
