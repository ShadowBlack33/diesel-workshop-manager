import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'

const schema = z.object({
  activo: z.boolean().optional(),
  rol:    z.enum(['gerente', 'secretaria', 'tecnico']).optional(),
  nombre: z.string().min(3).optional(),
})

/** Activar / desactivar o cambiar rol de un usuario (solo gerente) */
export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (user.rol !== 'gerente') return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
  if (id === user.id) {
    return NextResponse.json({ error: 'No puedes modificar tu propio usuario aquí' }, { status: 400 })
  }

  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const actualizado = await prisma.usuario.update({
    where:  { id },
    data:   parsed.data,
    select: { id: true, nombre: true, email: true, rol: true, activo: true, createdAt: true },
  })

  return NextResponse.json(actualizado)
}
