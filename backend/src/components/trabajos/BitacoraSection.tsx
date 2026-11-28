'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import clsx from 'clsx'
import { BitacoraItem, EtapaBitacora } from '@/types'

const ETAPAS: { key: EtapaBitacora; label: string }[] = [
  { key: 'diagnostico', label: 'Diagnóstico' },
  { key: 'inspeccion',  label: 'Inspección'  },
  { key: 'reparacion',  label: 'Reparación'  },
  { key: 'prueba',      label: 'Prueba'      },
  { key: 'entrega',     label: 'Entrega'     },
]

interface Props {
  trabajoId: string
  bitacoras: BitacoraItem[]
  userId:    string
  userRol:   string
}

export default function BitacoraSection({ trabajoId, bitacoras: iniciales, userId, userRol }: Props) {
  const router = useRouter()
  const [notas, setNotas]         = useState<BitacoraItem[]>(iniciales)
  const [texto, setTexto]         = useState('')
  const [etapa, setEtapa]         = useState<EtapaBitacora>('diagnostico')
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [editId, setEditId]       = useState<string | null>(null)
  const [editTexto, setEditTexto] = useState('')

  // Micrófono
  const [grabando, setGrabando]   = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl]   = useState<string | null>(null)
  const mediaRef  = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  async function iniciarGrabacion() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      chunksRef.current = []
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach(t => t.stop())
      }
      mr.start()
      mediaRef.current = mr
      setGrabando(true)
    } catch {
      setError('Debes permitir el acceso al micrófono')
    }
  }

  function detenerGrabacion() {
    mediaRef.current?.stop()
    setGrabando(false)
  }

  async function guardarNota() {
    if (!texto.trim() && !audioBlob) return
    setSaving(true)
    setError('')
    try {
      let audioSubido: string | undefined

      if (audioBlob) {
        const sasRes = await fetch('/api/fotos/upload', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ trabajoId, momento: 'proceso', extension: 'webm', esAudio: true }),
        })
        if (!sasRes.ok) throw new Error()
        const { sasUrl, urlFinal } = await sasRes.json()
        const subida = await fetch(sasUrl, { method: 'PUT', headers: { 'Content-Type': 'audio/webm' }, body: audioBlob })
        if (!subida.ok) throw new Error()
        audioSubido = urlFinal
      }

      const res = await fetch('/api/bitacora', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ trabajoId, notaTexto: texto.trim() || undefined, audioUrl: audioSubido, etapa }),
      })
      if (!res.ok) throw new Error()

      const nueva = await res.json()
      setNotas(prev => [...prev, nueva])
      setTexto('')
      setAudioBlob(null)
      setAudioUrl(null)
      router.refresh()
    } catch {
      setError('No se pudo guardar la nota. Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  async function guardarEdicion(id: string) {
    const res = await fetch(`/api/bitacora/${id}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ notaTexto: editTexto }),
    })
    if (res.ok) {
      const upd = await res.json()
      setNotas(prev => prev.map(n => n.id === id ? { ...n, notaTexto: upd.notaTexto, updatedAt: upd.updatedAt } : n))
      setEditId(null)
    }
  }

  async function eliminarNota(id: string) {
    if (!confirm('¿Eliminar esta nota?')) return
    const res = await fetch(`/api/bitacora/${id}`, { method: 'DELETE' })
    if (res.ok) setNotas(prev => prev.filter(n => n.id !== id))
  }

  const puedeEditar = (n: BitacoraItem) => userRol !== 'tecnico' || n.usuario.id === userId

  return (
    <div className="card p-4 mb-8">
      <p className="section-title">Bitácora</p>

      <div className="space-y-3 mb-4">
        {notas.length === 0 && <p className="text-xs text-zinc-600 italic">Sin notas aún.</p>}
        {notas.map(nota => (
          <div key={nota.id} className={clsx('rounded-r-lg border-l-2 pl-3 py-2 pr-2',
            nota.audioUrl ? 'border-l-purple-600 bg-purple-950/20' : 'border-l-[#2A2D3A] bg-[#0F1117]')}>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-medium text-zinc-300">{nota.usuario.nombre}</span>
              <span className="text-[10px] bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded">
                {ETAPAS.find(e => e.key === nota.etapa)?.label}
              </span>
              <span className="text-[10px] text-zinc-600 ml-auto">
                {formatDistanceToNow(new Date(nota.createdAt), { locale: es, addSuffix: true })}
              </span>
              {puedeEditar(nota) && (
                <>
                  {!nota.audioUrl && (
                    <button onClick={() => { setEditId(nota.id); setEditTexto(nota.notaTexto ?? '') }}
                            className="text-[10px] text-zinc-600 hover:text-zinc-400">Editar</button>
                  )}
                  <button onClick={() => eliminarNota(nota.id)} className="text-[10px] text-red-900 hover:text-red-400">Eliminar</button>
                </>
              )}
            </div>

            {editId === nota.id ? (
              <div className="space-y-2">
                <textarea value={editTexto} onChange={e => setEditTexto(e.target.value)} className="input-field resize-none text-xs" rows={3} />
                <div className="flex gap-2">
                  <button onClick={() => guardarEdicion(nota.id)} className="btn-primary text-xs px-3 py-1">Guardar</button>
                  <button onClick={() => setEditId(null)} className="btn-secondary text-xs px-3 py-1">Cancelar</button>
                </div>
              </div>
            ) : (
              <>
                {nota.notaTexto && <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{nota.notaTexto}</p>}
                {nota.audioUrl && <audio controls src={nota.audioUrl} className="w-full h-8 mt-1" />}
                {nota.latitud != null && nota.longitud != null && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${nota.latitud},${nota.longitud}`}
                     target="_blank" rel="noreferrer" className="text-[11px] text-[#D4AF37] mt-1 inline-block">
                    📍 Ubicación registrada en campo · ver en mapa
                  </a>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-[#2A2D3A] pt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-zinc-400 font-medium">Agregar nota</span>
          <select value={etapa} onChange={e => setEtapa(e.target.value as EtapaBitacora)} className="input-field w-auto text-xs py-1">
            {ETAPAS.map(e => <option key={e.key} value={e.key}>{e.label}</option>)}
          </select>
        </div>

        <textarea value={texto} onChange={e => setTexto(e.target.value)} className="input-field resize-none mb-2" rows={3}
                  placeholder="Describe lo que se encontró o realizó en esta etapa..." />

        {audioUrl && (
          <div className="mb-2 flex items-center gap-2">
            <audio controls src={audioUrl} className="flex-1 h-8" />
            <button onClick={() => { setAudioBlob(null); setAudioUrl(null) }} className="text-xs text-red-400 hover:text-red-300">✕</button>
          </div>
        )}

        {error && <p className="text-xs text-red-400 mb-2">{error}</p>}

        <div className="flex gap-2 justify-end">
          <button onClick={grabando ? detenerGrabacion : iniciarGrabacion}
                  className={clsx('btn-secondary text-xs flex items-center gap-1.5', grabando && 'border-red-800 text-red-400')}>
            {grabando ? '⏹ Detener' : '🎙 Grabar audio'}
          </button>
          <button onClick={guardarNota} disabled={saving || grabando || (!texto.trim() && !audioBlob)}
                  className="btn-primary text-xs disabled:opacity-50">
            {saving ? 'Guardando...' : 'Guardar nota'}
          </button>
        </div>
      </div>
    </div>
  )
}
