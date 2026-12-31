import type { RequestHandler } from 'express';
import multer, { MulterError } from 'multer';
import { MAX_IMAGE_BYTES, MAX_REFERENCES } from '@inkflow/shared';
import { HttpError } from '../errors/http-error.js';

const readReferences = multer({
  storage: multer.memoryStorage(),
  limits: { files: MAX_REFERENCES, fileSize: MAX_IMAGE_BYTES },
}).array('references');

const readPortrait = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fileSize: MAX_IMAGE_BYTES },
}).single('portrait');

function toHttpError(error: Error, field: string) {
  if (error instanceof MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return new HttpError(413, 'payload_too_large', { [field]: 'image_too_large' });
  }
  if (error instanceof MulterError && error.code === 'LIMIT_FILE_COUNT') {
    return new HttpError(400, 'validation_error', { [field]: 'too_many_images' });
  }
  return new HttpError(400, 'invalid_body');
}

export const receiveReferences: RequestHandler = (req, res, next) => {
  readReferences(req, res, (error) => {
    next(error ? toHttpError(error, 'references') : undefined);
  });
};

export const receivePortrait: RequestHandler = (req, res, next) => {
  readPortrait(req, res, (error) => {
    next(error ? toHttpError(error, 'portrait') : undefined);
  });
};

export const parseRequestField: RequestHandler = (req, _res, next) => {
  try {
    req.body = JSON.parse(req.body.request);
  } catch {
    throw new HttpError(400, 'invalid_json');
  }
  next();
};
