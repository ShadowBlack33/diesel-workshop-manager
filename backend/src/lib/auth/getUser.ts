import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/prisma/client'
import { verificarToken, UsuarioToken } from '@/lib/auth/token'

/**
 * Devuelve el usuario que hace la petición.
 * - App web: usa la sesión de NextAuth (cookie).
 * - App móvil (Ionic): usa el header "Authorization: Bearer <token>".
 */
export async function getUser(req: NextRequest): Promise<UsuarioToken | null> {
  const auth = req.headers.get('authorization')

  if (auth?.startsWith('Bearer ')) {
    const datos = await verificarToken(auth.slice(7))
    if (!datos) return null

    // Confirma que el usuario siga activo en la base de datos
    const usuario = await prisma.usuario.findUnique({
      where:  { id: datos.id },
      select: { id: true, nombre: true, email: true, rol: true, activo: true },
    })
    if (!usuario || !usuario.activo) return null
    return { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
  }

  const session = await getServerSession(authOptions)
  if (!session?.user) return null
  const u = session.user as any
  return { id: u.id, nombre: u.name ?? '', email: u.email ?? '', rol: u.rol }
}
