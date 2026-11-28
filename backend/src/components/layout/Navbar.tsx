'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import clsx from 'clsx'
import { Rol, ROLES_LABELS } from '@/types'

interface Props {
  user: { name?: string; email?: string; rol: Rol }
}

export default function Navbar({ user }: Props) {
  const pathname = usePathname()
  const esAdmin = user.rol === 'gerente' || user.rol === 'secretaria'

  const links = [
    { href: '/tablero', label: 'Tablero' },
    ...(esAdmin ? [{ href: '/historial', label: 'Historial' }] : []),
  ]

  const iniciales = (user.name ?? 'US')
    .replace(/^ing\.?\s+/i, '')
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()

  return (
    <nav className="border-b px-4 flex items-center justify-between h-14"
         style={{ background: '#0F1117', borderColor: '#2A2D3A' }}>
      <div className="flex items-center gap-6">
        <Link href="/tablero" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
               style={{ background: '#1A1D27', color: '#D4AF37', border: '1px solid #2A2D3A' }}>
            H<span style={{ color: '#C0C4CC' }}>D</span>
          </div>
          <span className="text-sm font-medium text-zinc-300 hidden sm:block">Taller</span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map(link => (
            <Link key={link.href} href={link.href}
                  className={clsx(
                    'text-sm px-3 py-1.5 rounded-lg transition-colors',
                    pathname.startsWith(link.href) ? 'text-zinc-100 bg-zinc-800' : 'text-zinc-500 hover:text-zinc-300'
                  )}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-xs font-medium text-zinc-300">{user.name}</p>
          <p className="text-xs text-zinc-600">{ROLES_LABELS[user.rol] ?? user.rol}</p>
        </div>
        <button onClick={() => signOut({ callbackUrl: '/login' })}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors hover:opacity-80"
                style={{ background: '#1A1D27', color: '#D4AF37', border: '1px solid #2A2D3A' }}
                title="Cerrar sesión">
          {iniciales}
        </button>
      </div>
    </nav>
  )
}
