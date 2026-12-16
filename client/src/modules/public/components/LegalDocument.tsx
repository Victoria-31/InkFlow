import { useTranslation } from 'react-i18next';
import { useNewScreen } from '@/hooks/useNewScreen';
import { PublicFooter } from './PublicFooter';

const CONTACT_EMAIL = 'inkflow@outlook.fr';

export type LegalSection = { title: string; text?: string; items?: string[] };

type LegalDocumentProps = { title: string; updatedOn: string; sections: LegalSection[] };

export function LegalDocument({ title, updatedOn, sections }: LegalDocumentProps) {
  const { t, i18n } = useTranslation();
  const headingRef = useNewScreen<HTMLHeadingElement>();
  const updateDate = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(updatedOn));

  return (
    <div className="flex min-h-svh flex-col">
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-16">
        <header className="flex flex-col gap-4">
          <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
            {title}
          </h1>
          <p className="text-small text-muted-foreground">{t('legalDocument.updatedOn', { date: updateDate })}</p>
        </header>

        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-2 text-body">
            <h2 className="font-semibold">{section.title}</h2>
            {section.text && <p className="text-muted-foreground">{section.text}</p>}
            {section.items && (
              <ul className="flex list-disc flex-col gap-2 pl-4 text-muted-foreground">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="flex flex-col gap-2 text-body">
          <h2 className="font-semibold">{t('legalDocument.contactTitle')}</h2>
          <p className="text-muted-foreground">
            {t('legalDocument.contactText')}{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary-light underline underline-offset-2">
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
