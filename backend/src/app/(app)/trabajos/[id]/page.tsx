import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/prisma/client'
import BitacoraSection from '@/components/trabajos/BitacoraSection'
import EstadoSelector from '@/components/trabajos/EstadoSelector'
import AsignarTecnico from '@/components/trabajos/AsignarTecnico'
import SubirFoto from '@/components/trabajos/SubirFoto'
import EliminarFoto from '@/components/trabajos/EliminarFoto'
import QrTrabajo from '@/components/trabajos/QrTrabajo'
import { SERVICIOS_LABELS, TipoServicio, EstadoTrabajo } from '@/types'

export const dynamic = 'force-dynamic'

export default async function DetallePage(props: { params: Promise<{ id: string }> }) {
  const { id }  = await props.params
  const session = await getServerSession(authOptions)
  const user    = session!.user as any

  const [trabajo, tecnicos] = await Promise.all([
    prisma.trabajo.findUnique({
      where: { id },
      include: {
        cliente:        true,
        tecnico:        { select: { id: true, nombre: true, rol: true } },
        usuarioCreador: { select: { nombre: true } },
        servicios:      true,
        bitacoras: {
          orderBy: { createdAt: 'asc' },
          include: { usuario: { select: { id: true, nombre: true, rol: true } } },
        },
        fotos: {
          orderBy: { createdAt: 'asc' },
          include: { usuario: { select: { nombre: true } } },
        },
      },
    }),
    prisma.usuario.findMany({
      where:   { activo: true },
      select:  { id: true, nombre: true, rol: true },
      orderBy: { nombre: 'asc' },
    }),
  ])

  if (!trabajo) notFound()

  const objeto = trabajo.tipoObjeto === 'vehiculo'
    ? [[trabajo.marcaObjeto, trabajo.modeloObjeto].filter(Boolean).join(' '), trabajo.placa].filter(Boolean).join(' · ')
    : [trabajo.descripcionObj, trabajo.referenciaPieza].filter(Boolean).join(' · ')

  const puedeAsignar = ['gerente', 'secretaria'].includes(user.rol)

  const filas = [
    ['Tipo',  trabajo.tipoObjeto === 'vehiculo' ? 'Vehículo' : 'Pieza'],
    ['Marca', trabajo.marcaObjeto],
    trabajo.tipoObjeto === 'vehiculo' ? ['Placa', trabajo.placa] : ['Referencia', trabajo.referenciaPieza],
    trabajo.tipoObjeto === 'vehiculo' && trabajo.kilometraje
      ? ['Kilometraje', `${trabajo.kilometraje.toLocaleString('es-CO')} km`] : null,
    ['Ingresó', new Date(trabajo.fechaIngreso).toLocaleString('es-CO', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Bogota',
    })],
    ['Creado por', trabajo.usuarioCreador.nombre],
  ].filter((f): f is [string, string] => !!f && !!f[1])

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <Link href="/tablero" className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors">← Tablero</Link>
          <h1 className="text-lg font-medium text-zinc-100 mt-1">
            {objeto || 'Sin descripción'}
            <span className="text-zinc-600 font-normal text-sm ml-2">#{trabajo.numero}</span>
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">{trabajo.cliente.nombre} · {trabajo.cliente.telefono}</p>
        </div>
        <EstadoSelector trabajoId={trabajo.id} estadoActual={trabajo.estado as EstadoTrabajo} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div className="card p-4">
          <p className="section-title">Información</p>
          <div className="space-y-2">
            {filas.map(([key, val]) => (
              <div key={key} className="flex justify-between text-sm">
                <span className="text-zinc-500">{key}</span>
                <span className="text-zinc-200 font-medium text-right">{val}</span>
              </div>
            ))}
            <div className="flex justify-between items-center text-sm pt-1">
              <span className="text-zinc-500">Técnico</span>
              {puedeAsignar ? (
                <AsignarTecnico trabajoId={trabajo.id} tecnicoActual={trabajo.tecnico} tecnicos={tecnicos} />
              ) : (
                <span className="text-zinc-200 font-medium">{trabajo.tecnico?.nombre ?? 'Sin asignar'}</span>
              )}
            </div>
          </div>
        </div>

        <div className="card p-4">
          <p className="section-title">Descripción del problema</p>
          <p className="text-sm text-zinc-300 leading-relaxed">
            {trabajo.descripcionProb ?? <span className="text-zinc-600 italic">Sin descripción</span>}
          </p>
          <div className="mt-3 pt-3 border-t border-[#2A2D3A]">
            <p className="section-title">Servicios</p>
            <div className="flex flex-wrap gap-1.5">
              {trabajo.servicios.map(s => (
                <span key={s.id} className="text-xs bg-blue-950/50 text-blue-300 border border-blue-900/50 px-2 py-0.5 rounded">
                  {SERVICIOS_LABELS[s.tipoServicio as TipoServicio] ?? s.tipoServicio}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <p className="section-title">Fotos</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {(['entrada', 'proceso', 'salida'] as const).map(momento => {
            const fotosDelMomento = trabajo.fotos.filter(f => f.momento === momento)
            return (
              <div key={momento}>
                <p className="text-xs text-zinc-600 mb-1 capitalize">{momento}</p>
                {fotosDelMomento.length > 0 ? (
                  fotosDelMomento.map(foto => (
                    <div key={foto.id} className="relative group mb-1">
                      <a href={foto.urlBlob} target="_blank" rel="noopener noreferrer">
                        <img src={foto.urlBlob} alt={momento}
                             className="w-full aspect-square object-cover rounded-lg border border-[#2A2D3A] hover:opacity-80 transition-opacity" />
                      </a>
                      <EliminarFoto fotoId={foto.id} />
                    </div>
                  ))
                ) : (
                  <div className="aspect-square rounded-lg border border-dashed border-[#2A2D3A] flex items-center justify-center text-zinc-700 text-xs">
                    Sin foto
                  </div>
                )}
              </div>
            )
          })}
          <SubirFoto trabajoId={trabajo.id} />
        </div>
      </div>

      <QrTrabajo trabajoId={trabajo.id} numero={trabajo.numero} titulo={objeto} cliente={trabajo.cliente.nombre} />

      <BitacoraSection
        trabajoId={trabajo.id}
        bitacoras={JSON.parse(JSON.stringify(trabajo.bitacoras))}
        userId={user.id}
        userRol={user.rol}
      />
    </div>
  )
}
