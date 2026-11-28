'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Usuario { id: string; nombre: string; rol: string }

interface Props {
  trabajoId:      string
  tecnicoActual?: { id: string; nombre: string } | null
  tecnicos:       Usuario[]
}

export default function AsignarTecnico({ trabajoId, tecnicoActual, tecnicos }: Props) {
  const [tecnicoId, setTecnicoId] = useState(tecnicoActual?.id ?? '')
  const [loading, setLoading]     = useState(false)
  const [guardado, setGuardado]   = useState(false)
  const router = useRouter()

  async function asignar(nuevoId: string) {
    setLoading(true)
    setGuardado(false)
    const res = await fetch(`/api/trabajos/${trabajoId}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ tecnicoId: nuevoId || null }),
    })
    if (res.ok) {
      setTecnicoId(nuevoId)
      setGuardado(true)
      router.refresh()
      setTimeout(() => setGuardado(false), 2000)
    }
    setLoading(false)
  }

  return (
    <div className="flex items-center gap-2">
      <select value={tecnicoId} onChange={e => asignar(e.target.value)} disabled={loading}
              className="input-field w-auto text-sm py-1 disabled:opacity-50">
        <option value="">Sin asignar</option>
        {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
      </select>
      {guardado && <span className="text-xs text-green-400">✓</span>}
    </div>
  )
}
