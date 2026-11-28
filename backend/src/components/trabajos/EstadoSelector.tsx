'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import clsx from 'clsx'
import { EstadoTrabajo } from '@/types'

const ESTADOS: { key: EstadoTrabajo; label: string; classes: string }[] = [
  { key: 'pendiente',  label: 'Pendiente',  classes: 'data-[active=true]:bg-red-950/60 data-[active=true]:text-red-300 data-[active=true]:border-red-800' },
  { key: 'en_proceso', label: 'En proceso', classes: 'data-[active=true]:bg-amber-950/60 data-[active=true]:text-amber-300 data-[active=true]:border-amber-800' },
  { key: 'listo',      label: 'Listo',      classes: 'data-[active=true]:bg-green-950/60 data-[active=true]:text-green-300 data-[active=true]:border-green-800' },
  { key: 'entregado',  label: 'Entregado',  classes: 'data-[active=true]:bg-zinc-800 data-[active=true]:text-zinc-300 data-[active=true]:border-zinc-600' },
]

interface Props {
  trabajoId:    string
  estadoActual: EstadoTrabajo
}

export default function EstadoSelector({ trabajoId, estadoActual }: Props) {
  const [estado, setEstado]   = useState<EstadoTrabajo>(estadoActual)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function cambiarEstado(nuevo: EstadoTrabajo) {
    if (nuevo === estado) return
    if (nuevo === 'entregado' && !confirm('¿Confirmas que el trabajo ya se entregó al cliente?')) return
    setLoading(true)
    const res = await fetch(`/api/trabajos/${trabajoId}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ estado: nuevo }),
    })
    if (res.ok) {
      setEstado(nuevo)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div>
      <p className="text-xs text-zinc-600 mb-2">Estado del trabajo</p>
      <div className="flex gap-1.5 flex-wrap">
        {ESTADOS.map(e => (
          <button key={e.key} data-active={estado === e.key} onClick={() => cambiarEstado(e.key)} disabled={loading}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors disabled:opacity-50',
              'border-[#2A2D3A] text-zinc-500 hover:text-zinc-300 hover:border-zinc-600',
              e.classes
            )}>
            {e.label}
          </button>
        ))}
      </div>
    </div>
  )
}
