'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import clsx from 'clsx'
import { SERVICIOS_LABELS, TipoServicio } from '@/types'

interface Trabajo {
  id:               string
  numero:           number
  tipoObjeto:       string
  placa?:           string | null
  descripcionObj?:  string | null
  marcaObjeto?:     string | null
  modeloObjeto?:    string | null
  referenciaPieza?: string | null
  fechaIngreso:     string
  cliente:   { nombre: string; telefono: string }
  tecnico?:  { nombre: string } | null
  servicios: { tipoServicio: string }[]
}

interface Props {
  pendientes: Trabajo[]
  en_proceso: Trabajo[]
  listos:     Trabajo[]
}

const columnas = [
  { key: 'pendientes', label: 'Pendiente',  dot: 'bg-red-400'   },
  { key: 'en_proceso', label: 'En proceso', dot: 'bg-amber-400' },
  { key: 'listos',     label: 'Listo',      dot: 'bg-green-400' },
]

function TarjetaTrabajo({ t, urgente }: { t: Trabajo; urgente?: boolean }) {
  const tiempo = formatDistanceToNow(new Date(t.fechaIngreso), { locale: es })

  const objeto = t.tipoObjeto === 'vehiculo'
    ? [[t.marcaObjeto, t.modeloObjeto].filter(Boolean).join(' '), t.placa].filter(Boolean).join(' · ')
    : [t.descripcionObj, t.referenciaPieza].filter(Boolean).join(' · ')

  return (
    <Link href={`/trabajos/${t.id}`}>
      <div className={clsx(
        'card p-3 hover:border-zinc-600 transition-colors cursor-pointer',
        urgente && 'border-l-2 border-l-red-500 rounded-l-none'
      )}>
        <div className="flex items-start justify-between mb-1.5">
          <span className="text-xs text-zinc-600">#{t.numero}</span>
          <span className={clsx('text-[10px] px-1.5 py-0.5 rounded',
            t.tipoObjeto === 'vehiculo' ? 'bg-blue-950/60 text-blue-300' : 'bg-purple-950/60 text-purple-300')}>
            {t.tipoObjeto === 'vehiculo' ? 'Vehículo' : 'Pieza'}
          </span>
        </div>

        <p className="text-sm font-medium text-zinc-100 mb-0.5">{t.cliente.nombre}</p>
        <p className="text-xs text-zinc-500 mb-2">{objeto}</p>

        <div className="flex flex-wrap gap-1 mb-2">
          {t.servicios.slice(0, 3).map((s, i) => (
            <span key={i} className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
              {SERVICIOS_LABELS[s.tipoServicio as TipoServicio] ?? s.tipoServicio}
            </span>
          ))}
          {t.servicios.length > 3 && <span className="text-[10px] text-zinc-600">+{t.servicios.length - 3}</span>}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-zinc-600">{t.tecnico?.nombre ?? 'Sin asignar'}</span>
          <span className="text-[11px] text-zinc-600">{tiempo}</span>
        </div>
      </div>
    </Link>
  )
}

export default function TablonKanban({ pendientes, en_proceso, listos }: Props) {
  const data: Record<string, Trabajo[]> = { pendientes, en_proceso, listos }

  const esUrgente = (t: Trabajo) =>
    (Date.now() - new Date(t.fechaIngreso).getTime()) / 36e5 > 24 && !t.tecnico

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {columnas.map(col => {
        const trabajos = data[col.key]
        return (
          <div key={col.key}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2 h-2 rounded-full ${col.dot}`} />
              <span className="text-sm font-medium text-zinc-300">{col.label}</span>
              <span className="ml-auto text-xs text-zinc-600">{trabajos.length}</span>
            </div>
            <div className="space-y-2">
              {trabajos.length === 0 && <div className="text-center py-8 text-xs text-zinc-700">Sin trabajos</div>}
              {trabajos.map(t => <TarjetaTrabajo key={t.id} t={t} urgente={esUrgente(t)} />)}
            </div>
          </div>
        )
      })}
    </div>
  )
}
