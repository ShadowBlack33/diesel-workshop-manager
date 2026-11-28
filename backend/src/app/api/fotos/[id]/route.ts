import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'
import { notificarCambio } from '@/lib/realtime/notificar'

/** Avisa a los demás dispositivos que una foto terminó de subirse */
export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const foto = await prisma.foto.findUnique({ where: { id } })
  if (!foto) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  await notificarCambio('foto_cambio', { trabajoId: foto.trabajoId })
  return NextResponse.json({ ok: true })
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const foto = await prisma.foto.findUnique({ where: { id } })
  if (!foto) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  await prisma.foto.delete({ where: { id } })
  await notificarCambio('foto_cambio', { trabajoId: foto.trabajoId })
  return NextResponse.json({ ok: true })
}
