import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { getUser } from '@/lib/auth/getUser'

const crearSchema = z.object({
  nombre:   z.string().min(3),
  email:    z.string().email(),
  password: z.string().min(6),
  rol:      z.enum(['gerente', 'secretaria', 'tecnico']),
})

/** Lista de usuarios. ?todos=1 incluye inactivos (solo gerente) */
export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const todos = new URL(req.url).searchParams.get('todos') === '1' && user.rol === 'gerente'

  const usuarios = await prisma.usuario.findMany({
    where:   todos ? {} : { activo: true },
    orderBy: { nombre: 'asc' },
    select:  {
      id: true, nombre: true, rol: true, activo: true,
      email: user.rol === 'gerente',
      createdAt: user.rol === 'gerente',
    },
  })

  return NextResponse.json(usuarios)
}

/** Registro de usuarios nuevos (solo gerente) */
export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (user.rol !== 'gerente') {
    return NextResponse.json({ error: 'Solo el gerente puede registrar usuarios' }, { status: 403 })
  }

  const parsed = crearSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const email = parsed.data.email.toLowerCase().trim()
  const existe = await prisma.usuario.findUnique({ where: { email } })
  if (existe) return NextResponse.json({ error: 'Ya existe un usuario con ese email' }, { status: 409 })

  const nuevo = await prisma.usuario.create({
    data: {
      nombre:       parsed.data.nombre.trim(),
      email,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
      rol:          parsed.data.rol,
    },
    select: { id: true, nombre: true, email: true, rol: true, activo: true, createdAt: true },
  })

  return NextResponse.json(nuevo, { status: 201 })
}
