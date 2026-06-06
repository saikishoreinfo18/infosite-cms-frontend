import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

import { isS3StorageEnabled } from './s3PublicUrl'

let client: S3Client | null = null

export function getS3Client(): S3Client {
  if (!isS3StorageEnabled()) {
    throw new Error('S3 is not configured. Set S3_BUCKET, S3_REGION, and credentials in .env')
  }
  if (!client) {
    client = new S3Client({
      region: process.env.S3_REGION,
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.S3_ENDPOINT),
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
      },
    })
  }
  return client
}

export function getS3Bucket(): string {
  const bucket = process.env.S3_BUCKET?.trim()
  if (!bucket) throw new Error('S3_BUCKET is not set')
  return bucket
}

export async function uploadBufferToS3(opts: {
  key: string
  body: Buffer
  contentType?: string
  dryRun?: boolean
}): Promise<void> {
  if (opts.dryRun) return
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: getS3Bucket(),
      Key: opts.key.replace(/\\/g, '/'),
      Body: opts.body,
      ContentType: opts.contentType || 'application/octet-stream',
    }),
  )
}
