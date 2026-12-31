import { z } from 'zod';
import type { Style } from './artist.js';
import { AVAILABILITIES, type Availability } from './availability.js';
import { optionalText } from './validation.js';

const RESERVED_USERNAMES = [
  'admin',
  'api',
  'artist',
  'assets',
  'images',
  'invite',
  'legal',
  'login',
  'logout',
  'my-projects',
  'privacy',
  'settings',
  'signup',
];

export const usernameSchema = z
  .string('required')
  .trim()
  .toLowerCase()
  .min(3, 'username_too_short')
  .max(30, 'too_long')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'invalid_username')
  .refine((username) => !RESERVED_USERNAMES.includes(username), 'reserved_username');

export const MAX_CITY_LENGTH = 100;
export const MAX_ADDRESS_LENGTH = 255;
export const MAX_BIO_LENGTH = 2000;

export const artistProfileSchema = z.object({
  city: optionalText(MAX_CITY_LENGTH),
  address: optionalText(MAX_ADDRESS_LENGTH),
  bio: optionalText(MAX_BIO_LENGTH),
  workingSlots: z
    .array(z.enum(AVAILABILITIES, 'invalid_availability'))
    .transform((slots) => AVAILABILITIES.filter((slot) => slots.includes(slot))),
  styleIds: z.array(z.number().int().positive()).transform((ids) => [...new Set(ids)]),
});

export type ArtistProfileInput = z.input<typeof artistProfileSchema>;
export type ArtistProfileUpdate = z.output<typeof artistProfileSchema>;

// Response of GET and PUT /api/artist/profile
export type ArtistProfile = {
  username: string;
  firstName: string;
  lastName: string;
  city: string | null;
  address: string | null;
  bio: string | null;
  portrait: string | null;
  workingSlots: Availability[];
  styleIds: number[];
  allStyles: Style[];
};

// Response of PUT /api/artist/profile/portrait
export type ArtistPortrait = { portrait: string };
