'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function EliminarFoto({ fotoId }: { fotoId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function eliminar() {
    if (!confirm('¿Eliminar esta foto?')) return
    setLoading(true)
    const res = await fetch(`/api/fotos/${fotoId}`, { method: 'DELETE' })
    if (res.ok) router.refresh()
    setLoading(false)
  }

  return (
    <button onClick={eliminar} disabled={loading} title="Eliminar foto"
      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-900/80 text-red-300 text-xs
                 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50">
      ✕
    </button>
  )
}
