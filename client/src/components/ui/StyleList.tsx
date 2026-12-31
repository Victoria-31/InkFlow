import { useTranslation } from 'react-i18next';
import type { Style } from '@inkflow/shared';

export function StyleList({ styles }: { styles: Style[] }) {
  const { t } = useTranslation();
  if (styles.length === 0) return null;

  return (
    <ul aria-label={t('common.styles')} className="flex flex-wrap gap-2">
      {styles.map((style) => (
        <li key={style.id} className="rounded-full bg-card px-3 py-1 text-small">
          {style.name}
        </li>
      ))}
    </ul>
  );
}
