'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

// ⚠️ SOLO VERSIÓN UNIVERSITARIA: usuarios de prueba (se activan con NEXT_PUBLIC_MODO_DEMO=true)
const MODO_DEMO = process.env.NEXT_PUBLIC_MODO_DEMO === 'true'
const USUARIOS_DEMO = [
  { titulo: 'Gerente',    email: 'demo.gerente@hdtaller.com' },
  { titulo: 'Secretaria', email: 'demo.secretaria@hdtaller.com' },
  { titulo: 'Técnico',    email: 'demo.tecnico@hdtaller.com' },
]

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function entrar(correo: string, clave: string) {
    setLoading(true)
    setError('')
    const res = await signIn('credentials', { email: correo, password: clave, redirect: false })
    if (res?.error) {
      setError('Email o contraseña incorrectos')
      setLoading(false)
    } else {
      router.push('/tablero')
      router.refresh()
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    entrar(email, password)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: '#0F1117' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
               style={{ background: '#1A1D27', border: '1px solid #2A2D3A' }}>
            <span className="text-2xl font-bold" style={{ color: '#D4AF37' }}>
              H<span style={{ color: '#C0C4CC' }}>D</span>
            </span>
          </div>
          <h1 className="text-xl font-medium text-zinc-100">Herramientas Diesel</h1>
          <p className="text-sm text-zinc-500 mt-1">Sistema de gestión de taller</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl p-6 space-y-4"
              style={{ background: '#1A1D27', border: '1px solid #2A2D3A' }}>
          <div className="space-y-1">
            <label className="text-xs text-zinc-400 font-medium">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                   placeholder="tu@correo.com" required className="input-field" />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-zinc-400 font-medium">Contraseña</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                   placeholder="••••••••" required className="input-field" />
          </div>

          {error && <p className="text-xs text-red-400 bg-red-950/30 px-3 py-2 rounded-lg">{error}</p>}

          <button type="submit" disabled={loading}
                  className="w-full py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                  style={{ background: '#1a1a2e', color: '#D4AF37', border: '1px solid #D4AF37' }}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {MODO_DEMO && (
          <div className="mt-5 rounded-2xl p-4" style={{ border: '1px dashed rgba(212,175,55,.45)', background: 'rgba(212,175,55,.05)' }}>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#D4AF37' }}>Usuarios de prueba</p>
            <p className="text-xs text-zinc-400 mt-1 mb-3">Contraseña: <b className="text-zinc-200">Demo2026</b></p>
            <div className="grid grid-cols-3 gap-2">
              {USUARIOS_DEMO.map(u => (
                <button key={u.email} type="button" disabled={loading}
                        onClick={() => { setEmail(u.email); setPassword('Demo2026'); entrar(u.email, 'Demo2026') }}
                        className="btn-secondary text-xs px-2">
                  {u.titulo}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
