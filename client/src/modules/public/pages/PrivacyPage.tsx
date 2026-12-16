import { useTranslation } from 'react-i18next';
import { LegalDocument, type LegalSection } from '../components/LegalDocument';

export function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <LegalDocument
      title={t('privacy.title')}
      updatedOn="2026-12-16"
      sections={t('privacy.sections', { returnObjects: true }) as LegalSection[]}
    />
  );
}
