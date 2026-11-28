import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'
import { notificarCambio } from '@/lib/realtime/notificar'

const editarNotaSchema = z.object({
  notaTexto: z.string().optional(),
  etapa:     z.enum(['diagnostico', 'inspeccion', 'reparacion', 'prueba', 'entrega']).optional(),
})

export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const nota = await prisma.bitacora.findUnique({ where: { id } })
  if (!nota) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  // Los técnicos solo editan sus propias notas
  if (user.rol === 'tecnico' && nota.usuarioId !== user.id) {
    return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
  }

  const parsed = editarNotaSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const actualizada = await prisma.bitacora.update({
    where:   { id },
    data:    parsed.data,
    include: { usuario: { select: { id: true, nombre: true, rol: true } } },
  })

  await notificarCambio('bitacora_cambio', { trabajoId: nota.trabajoId })
  return NextResponse.json(actualizada)
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const nota = await prisma.bitacora.findUnique({ where: { id } })
  if (!nota) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  if (user.rol === 'tecnico' && nota.usuarioId !== user.id) {
    return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
  }

  await prisma.bitacora.delete({ where: { id } })
  await notificarCambio('bitacora_cambio', { trabajoId: nota.trabajoId })
  return NextResponse.json({ ok: true })
}
