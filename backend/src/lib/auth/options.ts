import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma/client'

/** Login del panel web (sesión con cookie). La app móvil usa /api/mobile/login */
export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages:   { signIn: '/login' },
  secret:  process.env.NEXTAUTH_SECRET,

  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',      type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const usuario = await prisma.usuario.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
        })
        if (!usuario || !usuario.activo) return null

        const valido = await bcrypt.compare(credentials.password, usuario.passwordHash)
        if (!valido) return null

        return { id: usuario.id, name: usuario.nombre, email: usuario.email, rol: usuario.rol } as any
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) token.rol = (user as any).rol
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as any).id  = token.sub
        ;(session.user as any).rol = token.rol
      }
      return session
    },
  },
}
