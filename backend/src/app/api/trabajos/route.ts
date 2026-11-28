import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'
import { notificarCambio } from '@/lib/realtime/notificar'

const crearTrabajoSchema = z.object({
  clienteNombre:   z.string().min(2),
  clienteTelefono: z.string().min(7),
  clienteEmail:    z.string().email().optional().nullable().or(z.literal('')),
  tipoObjeto:      z.enum(['vehiculo', 'pieza']),
  placa:           z.string().nullable().optional(),
  descripcionObj:  z.string().nullable().optional(),
  marcaObjeto:     z.string().nullable().optional(),
  modeloObjeto:    z.string().nullable().optional(),
  kilometraje:     z.number().nullable().optional(),
  referenciaPieza: z.string().nullable().optional(),
  descripcionProb: z.string().nullable().optional(),
  tecnicoId:       z.string().uuid().optional().nullable().or(z.literal('')),
  servicios:       z.array(z.string()).min(1),
})

/**
 * Lista de trabajos.
 * Filtros: ?estado=  ?tecnicoId=  ?q=  ?numero=  ?activos=1  ?pagina=  ?limite=
 */
export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const estado    = searchParams.get('estado')
  const tecnicoId = searchParams.get('tecnicoId')
  const buscar    = searchParams.get('q')
  const numero    = searchParams.get('numero')
  const activos   = searchParams.get('activos') === '1'
  const pagina    = Math.max(1, parseInt(searchParams.get('pagina') ?? '1'))
  const limite    = Math.min(200, Math.max(1, parseInt(searchParams.get('limite') ?? '50')))

  const where: any = {}
  if (estado)        where.estado    = estado
  else if (activos)  where.estado    = { not: 'entregado' }
  if (tecnicoId)     where.tecnicoId = tecnicoId
  if (numero && !isNaN(parseInt(numero))) where.numero = parseInt(numero)
  if (buscar) {
    where.OR = [
      { placa:             { contains: buscar, mode: 'insensitive' } },
      { cliente: { nombre: { contains: buscar, mode: 'insensitive' } } },
      { referenciaPieza:   { contains: buscar, mode: 'insensitive' } },
      { descripcionObj:    { contains: buscar, mode: 'insensitive' } },
    ]
  }

  const [trabajos, total] = await Promise.all([
    prisma.trabajo.findMany({
      where,
      skip:    (pagina - 1) * limite,
      take:    limite,
      orderBy: { fechaIngreso: 'desc' },
      include: {
        cliente:   { select: { id: true, nombre: true, telefono: true } },
        tecnico:   { select: { id: true, nombre: true } },
        servicios: { select: { tipoServicio: true } },
      },
    }),
    prisma.trabajo.count({ where }),
  ])

  return NextResponse.json({ trabajos, total, pagina, limite })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (!['gerente', 'secretaria'].includes(user.rol)) {
    return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
  }

  const parsed = crearTrabajoSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const data = parsed.data

  const cliente = await prisma.cliente.create({
    data: {
      nombre:   data.clienteNombre,
      telefono: data.clienteTelefono,
      email:    data.clienteEmail || undefined,
    },
  })

  const trabajo = await prisma.trabajo.create({
    data: {
      clienteId:        cliente.id,
      usuarioCreadorId: user.id,
      tecnicoId:        data.tecnicoId || undefined,
      tipoObjeto:       data.tipoObjeto,
      placa:            data.placa ? data.placa.toUpperCase() : undefined,
      descripcionObj:   data.descripcionObj  || undefined,
      marcaObjeto:      data.marcaObjeto     || undefined,
      modeloObjeto:     data.modeloObjeto    || undefined,
      kilometraje:      data.kilometraje     ?? undefined,
      referenciaPieza:  data.referenciaPieza || undefined,
      descripcionProb:  data.descripcionProb || undefined,
      servicios: {
        create: data.servicios.map(s => ({ tipoServicio: s as any })),
      },
    },
    include: {
      cliente:   true,
      tecnico:   { select: { nombre: true } },
      servicios: true,
    },
  })

  await notificarCambio('trabajo_creado', { id: trabajo.id, numero: trabajo.numero, tecnicoId: trabajo.tecnicoId })
  return NextResponse.json(trabajo, { status: 201 })
}
