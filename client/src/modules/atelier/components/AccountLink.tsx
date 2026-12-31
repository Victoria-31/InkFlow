import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useArtistProfile } from '../hooks/useArtistProfile';

export function AccountLink() {
  const { t } = useTranslation();
  const { data: profile } = useArtistProfile();
  const initials = profile ? `${profile.firstName[0]}${profile.lastName[0]}` : '';

  return (
    <NavLink
      to="/artist/profile"
      className="flex items-center gap-3 rounded-full hover:bg-card aria-[current=page]:bg-card lg:w-full lg:rounded-md lg:p-2"
    >
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-card font-serif text-body text-primary-light lg:size-10"
      >
        {profile?.portrait ? <img src={profile.portrait} alt="" className="size-full object-cover" /> : initials}
      </span>
      <span className="sr-only flex-col lg:not-sr-only lg:flex">
        {profile && (
          <span className="text-body font-medium">
            {profile.firstName} {profile.lastName}
          </span>
        )}
        <span className="text-small text-muted-foreground">{t('profile.title')}</span>
      </span>
    </NavLink>
  );
}
