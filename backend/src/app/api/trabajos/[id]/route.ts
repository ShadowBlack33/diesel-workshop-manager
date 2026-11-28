import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'
import { notificarCambio } from '@/lib/realtime/notificar'

const editarTrabajoSchema = z.object({
  estado:          z.enum(['pendiente', 'en_proceso', 'listo', 'entregado']).optional(),
  tecnicoId:       z.string().uuid().optional().nullable(),
  descripcionProb: z.string().optional(),
  placa:           z.string().nullable().optional(),
  marcaObjeto:     z.string().nullable().optional(),
  modeloObjeto:    z.string().nullable().optional(),
  kilometraje:     z.number().optional(),
  referenciaPieza: z.string().nullable().optional(),
  descripcionObj:  z.string().nullable().optional(),
  fechaEntregaEst: z.string().datetime().optional(),
})

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const trabajo = await prisma.trabajo.findUnique({
    where: { id },
    include: {
      cliente:        true,
      tecnico:        { select: { id: true, nombre: true, rol: true } },
      usuarioCreador: { select: { nombre: true } },
      servicios:      true,
      bitacoras: {
        orderBy: { createdAt: 'asc' },
        include: { usuario: { select: { id: true, nombre: true, rol: true } } },
      },
      fotos: {
        orderBy: { createdAt: 'asc' },
        include: { usuario: { select: { nombre: true } } },
      },
    },
  })

  if (!trabajo) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(trabajo)
}

export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const parsed = editarTrabajoSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  if (parsed.data.tecnicoId !== undefined && user.rol === 'tecnico') {
    return NextResponse.json({ error: 'Solo gerente o secretaria pueden asignar técnico' }, { status: 403 })
  }

  const data: any = { ...parsed.data }
  if (data.fechaEntregaEst) data.fechaEntregaEst = new Date(data.fechaEntregaEst)
  if (data.estado === 'entregado') data.fechaCierre = new Date()
  else if (data.estado) data.fechaCierre = null

  const trabajo = await prisma.trabajo.update({
    where: { id },
    data,
    include: {
      cliente:   { select: { nombre: true, telefono: true } },
      tecnico:   { select: { id: true, nombre: true } },
      servicios: true,
    },
  })

  await notificarCambio('trabajo_actualizado', {
    id,
    numero:    trabajo.numero,
    estado:    trabajo.estado,
    tecnicoId: trabajo.tecnicoId,
    asignado:  parsed.data.tecnicoId !== undefined,
    por:       user.nombre,
  })
  return NextResponse.json(trabajo)
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (user.rol !== 'gerente') {
    return NextResponse.json({ error: 'Solo el gerente puede eliminar' }, { status: 403 })
  }

  await prisma.trabajo.delete({ where: { id } })
  await notificarCambio('trabajo_eliminado', { id })
  return NextResponse.json({ ok: true })
}
