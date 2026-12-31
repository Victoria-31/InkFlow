import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy } from 'lucide-react';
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
  const path = `/${username}/request`;
  const url = `${window.location.origin}${path}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-2 lg:max-w-none">
      <p className="text-small text-muted-foreground">{t('artistNav.requestLink')}</p>
      <div className="flex h-11 items-center gap-2 rounded-md border border-input bg-card pl-3">
        <span className="min-w-0 flex-1 truncate text-body">{`${window.location.host}${path}`}</span>
        <Button variant="ghost" onClick={handleCopy} className="h-full rounded-l-none">
          {state === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {state === 'copied' ? t('artistNav.copied') : t('artistNav.copy')}
        </Button>
      </div>
      <p role="status" className="text-small text-muted-foreground">
        {state === 'copied' && <span className="sr-only">{t('artistNav.linkCopied')}</span>}
        {state === 'failed' && t('artistNav.copyFailed', { url })}
      </p>
    </div>
  );
}
