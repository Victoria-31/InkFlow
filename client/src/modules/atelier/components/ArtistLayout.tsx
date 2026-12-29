import { Link, NavLink, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Archive, Layers } from 'lucide-react';
import { LogoutButton } from '@/components/LogoutButton';
import logo from '@/assets/logo.svg';
import { useArtistDashboard } from '../hooks/useArtistDashboard';
import { CopyRequestLink } from './CopyRequestLink';

const ARTIST_NAV_LINKS = [
  { to: '/artist/projects', label: 'artistNav.dashboard', icon: Layers },
  { to: '/artist/archive', label: 'artistNav.archive', icon: Archive },
];

export function ArtistLayout() {
  const { t } = useTranslation();
  const { data: dashboard } = useArtistDashboard();

  return (
    <div className="lg:flex">
      <header className="border-b lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-2 sm:px-8 lg:h-full lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:gap-8 lg:px-4 lg:py-8">
          <Link to="/artist/projects" className="flex items-center gap-2 rounded-md">
            <img src={logo} alt="" className="size-12 sm:size-16 lg:size-12" />
            {/* Logo text: outside the three text sizes */}
            <span className="font-serif text-title">InkFlow</span>
          </Link>
          <nav
            aria-label={t('artistNav.label')}
            className="order-last flex w-full gap-6 sm:order-none sm:w-auto sm:flex-1 lg:flex-col lg:gap-2"
          >
            {ARTIST_NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="flex h-11 items-center gap-3 border-b-2 border-transparent text-body text-muted-foreground hover:text-foreground aria-[current=page]:border-primary-light aria-[current=page]:font-semibold aria-[current=page]:text-foreground lg:rounded-md lg:border-b-0 lg:px-3 lg:aria-[current=page]:bg-card"
              >
                <link.icon aria-hidden="true" className="hidden size-4 lg:block" />
                {t(link.label)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-start gap-2 lg:flex-col">
            {dashboard && <CopyRequestLink username={dashboard.username} />}
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="lg:min-w-0 lg:flex-1">
        <Outlet />
      </div>
    </div>
  );
}
