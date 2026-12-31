import { IMAGE_TYPES, MAX_IMAGE_BYTES } from '@inkflow/shared';

export function findImageError(file: File) {
  if (!IMAGE_TYPES.includes(file.type)) return 'invalid_image';
  if (file.size > MAX_IMAGE_BYTES) return 'image_too_large';
  return undefined;
}
