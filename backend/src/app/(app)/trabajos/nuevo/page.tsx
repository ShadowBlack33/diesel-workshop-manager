'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import clsx from 'clsx'
import { SERVICIOS_LABELS, TipoServicio } from '@/types'

const SERVICIOS = Object.entries(SERVICIOS_LABELS) as [TipoServicio, string][]

const MARCAS_VEHICULO = [
  'Chevrolet', 'KIA', 'Hyundai', 'Mercedes-Benz', 'Volvo', 'International',
  'John Deere', 'Caterpillar', 'Nissan', 'Toyota', 'Ford', 'Mazda',
  'Mitsubishi', 'Volkswagen', 'Foton', 'Hino', 'Otra',
]

export default function NuevoTrabajoPage() {
  const router = useRouter()
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')
  const [tipoObjeto, setTipoObjeto] = useState<'vehiculo' | 'pieza'>('vehiculo')
  const [servicios, setServicios]   = useState<TipoServicio[]>([])

  function toggleServicio(s: TipoServicio) {
    setServicios(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (servicios.length === 0) {
      setError('Selecciona al menos un servicio')
      setLoading(false)
      return
    }

    const form = new FormData(e.currentTarget)
    const texto = (k: string) => (form.get(k) as string | null)?.trim() || null

    const body = {
      clienteNombre:   texto('clienteNombre'),
      clienteTelefono: texto('clienteTelefono'),
      clienteEmail:    texto('clienteEmail'),
      tipoObjeto,
      placa:           texto('placa'),
      marcaObjeto:     texto('marcaObjeto'),
      modeloObjeto:    texto('modeloObjeto'),
      kilometraje:     texto('kilometraje') ? Number(texto('kilometraje')) : null,
      descripcionObj:  texto('descripcionObj'),
      referenciaPieza: texto('referenciaPieza'),
      descripcionProb: texto('descripcionProb'),
      servicios,
    }

    const res = await fetch('/api/trabajos', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    })

    if (!res.ok) {
      setError('Error al crear el trabajo. Verifica los datos.')
      setLoading(false)
      return
    }

    const trabajo = await res.json()
    router.push(`/trabajos/${trabajo.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-zinc-500 hover:text-zinc-300 transition-colors text-sm">
          ← Volver
        </button>
        <h1 className="text-lg font-medium text-zinc-100">Nuevo trabajo</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card p-4">
          <p className="section-title">Tipo de objeto</p>
          <div className="grid grid-cols-2 gap-3">
            {(['vehiculo', 'pieza'] as const).map(tipo => (
              <button key={tipo} type="button" onClick={() => setTipoObjeto(tipo)}
                className={clsx('py-3 rounded-lg text-sm font-medium transition-colors border',
                  tipoObjeto === tipo
                    ? 'bg-[#1a1a2e] text-[#D4AF37] border-[#D4AF37]'
                    : 'bg-transparent text-zinc-400 border-[#2A2D3A] hover:border-zinc-600')}>
                {tipo === 'vehiculo' ? '🚗 Vehículo' : '⚙️ Pieza / componente'}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {tipoObjeto === 'vehiculo' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Placa</label>
                    <input name="placa" className="input-field uppercase" placeholder="ABC 123" />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Marca</label>
                    <select name="marcaObjeto" className="input-field">
                      <option value="">Seleccionar...</option>
                      {MARCAS_VEHICULO.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Modelo / referencia</label>
                    <input name="modeloObjeto" className="input-field" placeholder="Ej: Sportage 2.0 2019" />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Kilometraje</label>
                    <input name="kilometraje" type="number" className="input-field" placeholder="Ej: 85000" />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Tipo de pieza</label>
                    <input name="descripcionObj" className="input-field" placeholder="Ej: Inyector, Bomba..." />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-400 mb-1 block">Marca</label>
                    <input name="marcaObjeto" className="input-field" placeholder="Ej: Bosch, Delphi, Denso" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-zinc-400 mb-1 block">Referencia de la pieza</label>
                  <input name="referenciaPieza" className="input-field" placeholder="Ej: 0 445 110 209" />
                </div>
              </>
            )}
          </div>
        </div>

        <div className="card p-4">
          <p className="section-title">Cliente</p>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-zinc-400 mb-1 block">Nombre / empresa *</label>
              <input name="clienteNombre" required className="input-field" placeholder="Ej: Carlos Mejía" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 mb-1 block">Teléfono *</label>
              <input name="clienteTelefono" required className="input-field" placeholder="300 000 0000" />
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Email (opcional)</label>
            <input name="clienteEmail" type="email" className="input-field" placeholder="correo@empresa.com" />
          </div>
        </div>

        <div className="card p-4">
          <p className="section-title">Servicios a realizar *</p>
          <div className="flex flex-wrap gap-2">
            {SERVICIOS.map(([key, label]) => (
              <button key={key} type="button" onClick={() => toggleServicio(key)}
                className={clsx('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border',
                  servicios.includes(key)
                    ? 'bg-blue-950/60 text-blue-300 border-blue-800'
                    : 'bg-transparent text-zinc-500 border-[#2A2D3A] hover:border-zinc-600 hover:text-zinc-300')}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <p className="section-title">Descripción del problema</p>
          <textarea name="descripcionProb" className="input-field resize-none" rows={4}
                    placeholder="Describa el problema, síntomas u observaciones del cliente..." />
        </div>

        {error && <p className="text-xs text-red-400 bg-red-950/30 px-3 py-2 rounded-lg">{error}</p>}

        <div className="flex gap-3 justify-end pb-8">
          <button type="button" onClick={() => router.back()} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
            {loading ? 'Creando...' : 'Crear trabajo →'}
          </button>
        </div>
      </form>
    </div>
  )
}
