import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export type StoredFile = { key: string; content: Buffer; contentType: string };

const HOUR_MS = 60 * 60 * 1000;
const SIGNED_URL_DURATION_S = 2 * 60 * 60;

const Bucket = process.env.STORAGE_BUCKET;

const storage = new S3Client({
  endpoint: process.env.STORAGE_ENDPOINT,
  region: process.env.STORAGE_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY ?? '',
  },
  forcePathStyle: true,
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
});

export async function uploadFiles(files: StoredFile[]) {
  const uploads = files.map(({ key, content, contentType }) =>
    storage.send(
      new PutObjectCommand({
        Bucket,
        Key: key,
        Body: content,
        ContentType: contentType,
        CacheControl: `private, max-age=${SIGNED_URL_DURATION_S}`,
      }),
    ),
  );
  const results = await Promise.allSettled(uploads);
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) {
    throw failure.reason;
  }
}

export async function deleteFiles(keys: string[]) {
  await storage.send(new DeleteObjectsCommand({ Bucket, Delete: { Objects: keys.map((key) => ({ Key: key })) } }));
}

function startOfCurrentHour() {
  return new Date(Math.floor(Date.now() / HOUR_MS) * HOUR_MS);
}

export function getFileUrl(key: string) {
  return getSignedUrl(storage, new GetObjectCommand({ Bucket, Key: key }), {
    expiresIn: SIGNED_URL_DURATION_S,
    signingDate: startOfCurrentHour(),
  });
}
