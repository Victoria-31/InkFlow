import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { PublicArtist } from '@inkflow/shared';
import koi from '@/assets/koi.svg';

type ArtistHeroProps = Pick<PublicArtist, 'portrait' | 'firstName' | 'lastName' | 'city'> & {
  titleTag?: 'h1' | 'p';
  children?: ReactNode;
};

export function ArtistHero({ portrait, firstName, lastName, city, titleTag: Title = 'h1', children }: ArtistHeroProps) {
  const { t } = useTranslation();

  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-card sm:aspect-square">
      {portrait ? (
        <img src={portrait} alt={t('artist.photoAlt', { name: firstName })} className="size-full object-cover" />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-x-8 top-8 bottom-1/3 bg-primary opacity-30"
          style={{ maskImage: `url(${koi})`, maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'center' }}
        />
      )}
      {/* Gradient so the title stays readable on the photo */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-background via-background/80 to-transparent p-6 pt-24 sm:p-8">
        <p className="eyebrow">{[`${firstName} ${lastName}`, city].filter(Boolean).join(' / ')}</p>
        <Title className="page-title">{t('artist.tagline')}</Title>
      </div>
      {children}
    </div>
  );
}
