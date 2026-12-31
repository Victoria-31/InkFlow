import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { ArtistHero } from '@/components/ui/ArtistHero';
import { buttonVariants } from '@/components/ui/Button';
import { StyleList } from '@/components/ui/StyleList';
import { ArtistQueryState } from '../components/ArtistQueryState';
import { PublicPage } from '../components/PublicPage';
import { useArtist } from '../hooks/useArtist';

export function ArtistPage() {
  const { username = '' } = useParams();
  const { t } = useTranslation();
  const query = useArtist(username);

  if (!query.data) return <ArtistQueryState query={query} />;

  const artist = query.data;
  return (
    <PublicPage artist={artist}>
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:pt-8">
        <ArtistHero {...artist} />

        <div className="flex flex-col gap-6">
          <StyleList styles={artist.styles} />
          {artist.bio && <p className="text-body text-muted-foreground">{artist.bio}</p>}

          <section aria-labelledby="journey" className="flex flex-col gap-4">
            <h2 id="journey" className="eyebrow">
              {t('artist.journeyTitle')}
            </h2>
            <ol className="flex flex-col gap-4">
              {[1, 2, 3].map((number) => (
                <li key={number} className="flex items-center gap-4">
                  <span aria-hidden="true" className="w-12 shrink-0 page-title leading-none text-primary-light">
                    0{number}
                  </span>
                  <div>
                    <p className="text-body">{t(`artist.journey.${number}.title`)}</p>
                    <p className="text-small text-muted-foreground">{t(`artist.journey.${number}.text`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <Link to={`/${artist.username}/request`} className={buttonVariants({ size: 'lg' })}>
            {t('artist.cta')} <ArrowRight aria-hidden="true" />
          </Link>
          <p className="text-center text-small text-muted-foreground lg:text-left">{t('artist.ctaNote')}</p>
        </div>
      </div>
    </PublicPage>
  );
}
