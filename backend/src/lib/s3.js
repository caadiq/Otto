import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../config/index.js';

// 내부 통신용 클라이언트(업로드/삭제): docker 네트워크의 rustfs:9000
const s3 = new S3Client({
  endpoint: config.s3.endpoint,
  region: 'auto',
  credentials: {
    accessKeyId: config.s3.accessKey,
    secretAccessKey: config.s3.secretKey,
  },
  forcePathStyle: true,
});

// 서명 URL 발급용 클라이언트: 외부에서 접근 가능한 공개 호스트(s3.caadiq.co.kr)로 서명해야
// 폰에서 다운로드 가능. Caddy가 Host를 보존해 프록시하므로 시그니처가 유효.
const s3Public = new S3Client({
  endpoint: config.s3.publicUrl,
  region: 'auto',
  credentials: {
    accessKeyId: config.s3.accessKey,
    secretAccessKey: config.s3.secretKey,
  },
  forcePathStyle: true,
});

export const S3_BUCKET = config.s3.bucket;

export async function uploadObject(key, body, contentType) {
  await s3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
}

export async function deleteObject(key) {
  await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }));
}

// 객체를 버퍼로 가져오기(아이콘 서빙용). aws-sdk v3 Body는 pipe보다
// transformToByteArray가 안정적이다.
export async function getObjectBuffer(key) {
  const r = await s3.send(new GetObjectCommand({ Bucket: S3_BUCKET, Key: key }))
  const bytes = await r.Body.transformToByteArray()
  return { buffer: Buffer.from(bytes), contentType: r.ContentType }
}

// 시간제한 서명 다운로드 URL (기본 1시간)
export async function getDownloadUrl(key, expiresIn = 3600) {
  return getSignedUrl(
    s3Public,
    new GetObjectCommand({ Bucket: S3_BUCKET, Key: key }),
    { expiresIn }
  );
}
