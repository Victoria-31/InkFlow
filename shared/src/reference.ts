export const MAX_REFERENCES = 3;
export const MAX_REFERENCE_MB = 10;
export const MAX_REFERENCE_BYTES = MAX_REFERENCE_MB * 1024 * 1024;
export const REFERENCE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export type ReferenceImage = { id: number; url: string };
