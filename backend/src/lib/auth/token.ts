import { SignJWT, jwtVerify } from 'jose'

export type RolUsuario = 'gerente' | 'secretaria' | 'tecnico'

export interface UsuarioToken {
  id:     string
  nombre: string
  email:  string
  rol:    RolUsuario
}

function clave() {
  const secreto = process.env.NEXTAUTH_SECRET
  if (!secreto) throw new Error('Falta NEXTAUTH_SECRET en el .env')
  return new TextEncoder().encode(secreto)
}

/** Firma un token para la app móvil (válido 30 días) */
export async function firmarToken(usuario: UsuarioToken): Promise<string> {
  return new SignJWT({ nombre: usuario.nombre, email: usuario.email, rol: usuario.rol })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(usuario.id)
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(clave())
}

/** Verifica un token de la app móvil. Devuelve null si es inválido o expiró */
export async function verificarToken(token: string): Promise<UsuarioToken | null> {
  try {
    const { payload } = await jwtVerify(token, clave())
    if (!payload.sub) return null
    return {
      id:     payload.sub,
      nombre: String(payload.nombre ?? ''),
      email:  String(payload.email ?? ''),
      rol:    payload.rol as RolUsuario,
    }
  } catch {
    return null
  }
}
