import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'
import { notificarCambio } from '@/lib/realtime/notificar'

const crearNotaSchema = z.object({
  trabajoId: z.string().uuid(),
  notaTexto: z.string().optional(),
  audioUrl:  z.string().url().optional(),
  etapa:     z.enum(['diagnostico', 'inspeccion', 'reparacion', 'prueba', 'entrega']),
  latitud:   z.number().min(-90).max(90).optional(),
  longitud:  z.number().min(-180).max(180).optional(),
})

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const parsed = crearNotaSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  if (!parsed.data.notaTexto?.trim() && !parsed.data.audioUrl) {
    return NextResponse.json({ error: 'La nota necesita texto o audio' }, { status: 400 })
  }

  const nota = await prisma.bitacora.create({
    data: { ...parsed.data, usuarioId: user.id },
    include: { usuario: { select: { id: true, nombre: true, rol: true } } },
  })

  await notificarCambio('bitacora_cambio', { trabajoId: nota.trabajoId })
  return NextResponse.json(nota, { status: 201 })
}
