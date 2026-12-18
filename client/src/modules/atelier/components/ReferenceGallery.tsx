import { useTranslation } from 'react-i18next';
import type { ReferenceImage } from '@inkflow/shared';

export function ReferenceGallery({ references }: { references: ReferenceImage[] }) {
  const { t } = useTranslation();

  return (
    <ul className="grid grid-cols-3 items-start gap-2">
      {references.map((reference, index) => (
        <li key={reference.id}>
          <a href={reference.url} target="_blank" rel="noreferrer" className="block rounded-lg">
            <img
              src={reference.url}
              alt={t('requests.referenceAlt', { number: index + 1 })}
              loading="lazy"
              className="w-full rounded-lg"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
