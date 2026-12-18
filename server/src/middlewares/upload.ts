import type { RequestHandler } from 'express';
import multer, { MulterError } from 'multer';
import { MAX_REFERENCE_BYTES, MAX_REFERENCES } from '@inkflow/shared';
import { HttpError } from '../errors/http-error.js';

const readFiles = multer({
  storage: multer.memoryStorage(),
  limits: { files: MAX_REFERENCES, fileSize: MAX_REFERENCE_BYTES },
}).array('references');

function toHttpError(error: Error) {
  if (error instanceof MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return new HttpError(413, 'payload_too_large', { references: 'image_too_large' });
  }
  if (error instanceof MulterError && error.code === 'LIMIT_FILE_COUNT') {
    return new HttpError(400, 'validation_error', { references: 'too_many_images' });
  }
  return new HttpError(400, 'invalid_body');
}

export const receiveReferences: RequestHandler = (req, res, next) => {
  readFiles(req, res, (error) => {
    next(error ? toHttpError(error) : undefined);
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
