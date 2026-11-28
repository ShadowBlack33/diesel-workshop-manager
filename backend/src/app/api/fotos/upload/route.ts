import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'
import { generarSasUpload, urlBlob } from '@/lib/azure/blob'

const schema = z.object({
  trabajoId: z.string().uuid(),
  momento:   z.enum(['entrada', 'proceso', 'salida']),
  extension: z.enum(['jpg', 'jpeg', 'png', 'webp', 'webm', 'mp3', 'mp4', 'm4a', 'ogg']),
  esAudio:   z.boolean().optional(),
})

/**
 * Devuelve una URL firmada para subir el archivo directo a Cloudflare R2.
 * Si es foto, deja el registro creado en la base de datos.
 */
export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { trabajoId, momento, extension, esAudio } = parsed.data
  const carpeta  = esAudio ? 'audios' : 'fotos'
  const blobName = `trabajos/${trabajoId}/${carpeta}/${momento}_${Date.now()}.${extension}`

  const sasUrl   = await generarSasUpload(blobName)
  const urlFinal = urlBlob(blobName)

  let fotoId: string | undefined
  if (!esAudio) {
    const foto = await prisma.foto.create({
      data: { trabajoId, usuarioId: user.id, urlBlob: urlFinal, momento },
    })
    fotoId = foto.id
  }

  return NextResponse.json({ sasUrl, urlFinal, blobName, fotoId })
}
