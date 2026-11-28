import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

// Almacenamiento en Cloudflare R2 (compatible con S3)
const client = new S3Client({
  region:   'auto',
  endpoint: process.env.R2_ENDPOINT!,
  credentials: {
    accessKeyId:     process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

const bucket = process.env.R2_BUCKET_NAME!

/** URL firmada para subir directo desde el navegador o el celular (15 min) */
export async function generarSasUpload(blobName: string): Promise<string> {
  const command = new PutObjectCommand({ Bucket: bucket, Key: blobName })
  return getSignedUrl(client, command, { expiresIn: 900 })
}

/** URL pública de un archivo ya subido */
export function urlBlob(blobName: string): string {
  return `${process.env.R2_PUBLIC_URL}/${blobName}`
}

/** Elimina un archivo */
export async function eliminarBlob(blobName: string): Promise<void> {
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: blobName }))
}
