'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function EliminarTrabajo({ trabajoId }: { trabajoId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function eliminar() {
    if (!confirm('¿Seguro que deseas eliminar este trabajo? Esta acción no se puede deshacer.')) return
    setLoading(true)
    const res = await fetch(`/api/trabajos/${trabajoId}`, { method: 'DELETE' })
    if (res.ok) router.refresh()
    else alert('Error al eliminar el trabajo')
    setLoading(false)
  }

  return (
    <button onClick={eliminar} disabled={loading}
            className="text-xs text-red-900 hover:text-red-400 transition-colors disabled:opacity-50">
      {loading ? '...' : 'Eliminar'}
    </button>
  )
}
