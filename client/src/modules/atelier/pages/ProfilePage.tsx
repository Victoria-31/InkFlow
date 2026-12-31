import { useTranslation } from 'react-i18next';
import { useNewScreen } from '@/hooks/useNewScreen';
import { CopyRequestLink } from '../components/CopyRequestLink';
import { ProfileForm } from '../components/ProfileForm';
import { useArtistProfile } from '../hooks/useArtistProfile';

export function ProfilePage() {
  const { t } = useTranslation();
  const headingRef = useNewScreen<HTMLHeadingElement>();
  const { data: profile, isPending, isError } = useArtistProfile();

  let content;
  if (isPending) {
    content = <p role="status">{t('common.loading')}</p>;
  } else if (isError) {
    content = <p role="alert">{t('common.genericError')}</p>;
  } else {
    content = <ProfileForm profile={profile} />;
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-12">
        <h1 ref={headingRef} tabIndex={-1} className="page-title outline-none">
          {t('profile.title')}
        </h1>
        {profile && <CopyRequestLink username={profile.username} />}
      </div>
      {content}
    </main>
  );
}
