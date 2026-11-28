import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { firmarToken } from '@/lib/auth/token'

const schema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
})

/** Login de la app móvil: devuelve un token para usar en el header Authorization */
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Email y contraseña son obligatorios' }, { status: 400 })
  }

  const { email, password } = parsed.data
  const usuario = await prisma.usuario.findUnique({ where: { email: email.toLowerCase().trim() } })

  if (!usuario || !usuario.activo || !(await bcrypt.compare(password, usuario.passwordHash))) {
    return NextResponse.json({ error: 'Email o contraseña incorrectos' }, { status: 401 })
  }

  const datos = { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
  const token = await firmarToken(datos)

  return NextResponse.json({ token, usuario: datos })
}
