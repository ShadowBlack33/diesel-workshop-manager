'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Momento = 'entrada' | 'proceso' | 'salida'

export default function SubirFoto({ trabajoId }: { trabajoId: string }) {
  const [momento, setMomento] = useState<Momento>('entrada')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const router = useRouter()

  async function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setError('La foto no puede pesar más de 10MB')
      return
    }

    setLoading(true)
    setError('')
    try {
      const ext = (file.name.split('.').pop()?.toLowerCase() ?? 'jpg').replace('jpeg', 'jpg')

      const sasRes = await fetch('/api/fotos/upload', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ trabajoId, momento, extension: ext, esAudio: false }),
      })
      if (!sasRes.ok) throw new Error()
      const { sasUrl, fotoId } = await sasRes.json()

      const subida = await fetch(sasUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
      if (!subida.ok) {
        // Si no subió, se borra el registro para no dejar fotos "fantasma"
        if (fotoId) await fetch(`/api/fotos/${fotoId}`, { method: 'DELETE' })
        throw new Error()
      }

      if (fotoId) await fetch(`/api/fotos/${fotoId}`, { method: 'POST' })
      router.refresh()
    } catch {
      setError('Error al subir la foto. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <p className="text-xs text-zinc-600 mb-1">Subir</p>
      <div className="space-y-1.5">
        <select value={momento} onChange={e => setMomento(e.target.value as Momento)} className="input-field text-xs py-1 w-full">
          <option value="entrada">Entrada</option>
          <option value="proceso">Proceso</option>
          <option value="salida">Salida</option>
        </select>
        <label className={`aspect-square rounded-lg border border-dashed border-[#2A2D3A] flex items-center justify-center
          text-zinc-600 text-xs cursor-pointer hover:border-zinc-500 hover:text-zinc-400 transition-colors
          ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {loading ? 'Subiendo...' : '+ Foto'}
          <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment"
                 className="hidden" disabled={loading} onChange={handleFoto} />
        </label>
        {error && <p className="text-[10px] text-red-400">{error}</p>}
      </div>
    </div>
  )
}
