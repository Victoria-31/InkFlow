import { useTranslation } from 'react-i18next';
import { LegalDocument, type LegalSection } from '../components/LegalDocument';

export function LegalPage() {
  const { t } = useTranslation();

  return (
    <LegalDocument
      title={t('legal.title')}
      updatedOn="2026-12-16"
      sections={t('legal.sections', { returnObjects: true }) as LegalSection[]}
    />
  );
}
