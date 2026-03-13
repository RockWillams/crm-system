// S3 对象存储服务
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.S3_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || '',
    secretAccessKey: process.env.S3_SECRET_KEY || '',
  },
});

const BUCKET = process.env.S3_BUCKET || 'crm-recordings';

// 上传文件
export async function uploadFile(
  key: string,
  body: Buffer | string,
  contentType?: string
): Promise<string> {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );

  return `${process.env.S3_ENDPOINT}/${BUCKET}/${key}`;
}

// 上传录音
export async function uploadRecording(
  callId: string,
  audioBuffer: Buffer
): Promise<string> {
  const now = new Date();
  const key = `recordings/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${callId}.mp3`;
  return uploadFile(key, audioBuffer, 'audio/mpeg');
}

// 获取文件 URL
export async function getFileUrl(key: string): Promise<string> {
  return `${process.env.S3_ENDPOINT}/${BUCKET}/${key}`;
}

// 删除文件
export async function deleteFile(key: string): Promise<void> {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
}