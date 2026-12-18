import { useTranslation } from 'react-i18next';
import type { ReferenceFile } from '../project-request-form';

export function ReferenceThumbnails({ references }: { references: ReferenceFile[] }) {
  const { t } = useTranslation();

  if (references.length === 0) return null;

  return (
    <ul aria-label={t('request.references.listLabel')} className="flex flex-wrap gap-2">
      {references.map((reference, index) => (
        <li key={reference.previewUrl}>
          <img src={reference.previewUrl} alt={t('request.references.alt', { number: index + 1 })} className="h-20 rounded-lg" />
        </li>
      ))}
    </ul>
  );
}
