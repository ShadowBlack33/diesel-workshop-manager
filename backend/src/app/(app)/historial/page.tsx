import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/prisma/client'
import { SERVICIOS_LABELS, TipoServicio } from '@/types'
import EliminarTrabajo from '@/components/trabajos/EliminarTrabajo'

export const dynamic = 'force-dynamic'

const ESTADO_CONFIG: Record<string, { label: string; classes: string }> = {
  pendiente:  { label: 'Pendiente',  classes: 'bg-red-950/60 text-red-300 border-red-800' },
  en_proceso: { label: 'En proceso', classes: 'bg-amber-950/60 text-amber-300 border-amber-800' },
  listo:      { label: 'Listo',      classes: 'bg-green-950/60 text-green-300 border-green-800' },
  entregado:  { label: 'Entregado',  classes: 'bg-zinc-800 text-zinc-400 border-zinc-600' },
}

interface SearchParams {
  q?: string; estado?: string; tecnico?: string; periodo?: string; pagina?: string
}

export default async function HistorialPage(props: { searchParams: Promise<SearchParams> }) {
  const sp      = await props.searchParams
  const session = await getServerSession(authOptions)
  const user    = session!.user as any
  if (user.rol === 'tecnico') redirect('/tablero')

  const pagina = Math.max(1, parseInt(sp.pagina ?? '1'))
  const limite = 15

  const where: any = {}
  if (sp.estado)  where.estado    = sp.estado
  if (sp.tecnico) where.tecnicoId = sp.tecnico
  if (sp.q) {
    where.OR = [
      { placa:             { contains: sp.q, mode: 'insensitive' } },
      { cliente: { nombre: { contains: sp.q, mode: 'insensitive' } } },
      { referenciaPieza:   { contains: sp.q, mode: 'insensitive' } },
      { descripcionObj:    { contains: sp.q, mode: 'insensitive' } },
    ]
  }
  if (sp.periodo) {
    const desde = new Date()
    if (sp.periodo === 'hoy')    desde.setHours(0, 0, 0, 0)
    if (sp.periodo === 'semana') desde.setDate(desde.getDate() - 7)
    if (sp.periodo === 'mes')    desde.setMonth(desde.getMonth() - 1)
    if (sp.periodo === 'anio')   desde.setFullYear(desde.getFullYear() - 1)
    where.fechaIngreso = { gte: desde }
  }

  const [trabajos, total, tecnicos, conteos] = await Promise.all([
    prisma.trabajo.findMany({
      where,
      skip:    (pagina - 1) * limite,
      take:    limite,
      orderBy: { fechaIngreso: 'desc' },
      include: {
        cliente:   { select: { nombre: true } },
        tecnico:   { select: { nombre: true } },
        servicios: { select: { tipoServicio: true } },
      },
    }),
    prisma.trabajo.count({ where }),
    prisma.usuario.findMany({ where: { activo: true }, select: { id: true, nombre: true }, orderBy: { nombre: 'asc' } }),
    prisma.trabajo.groupBy({ by: ['estado'], _count: { estado: true } }),
  ])

  const totalPaginas = Math.ceil(total / limite)
  const conteoMap: Record<string, number> = {}
  conteos.forEach(c => { conteoMap[c.estado] = c._count.estado })
  const puedeEliminar = user.rol === 'gerente'

  const enlacePagina = (n: number) => {
    const params = new URLSearchParams()
    Object.entries({ ...sp, pagina: String(n) }).forEach(([k, v]) => { if (v) params.set(k, v) })
    return `/historial?${params.toString()}`
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-lg font-medium text-zinc-100">Historial de trabajos</h1>
        <p className="text-sm text-zinc-500 mt-0.5">{total} trabajos encontrados</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Pendientes', val: conteoMap['pendiente']  ?? 0, color: 'text-red-400'   },
          { label: 'En proceso', val: conteoMap['en_proceso'] ?? 0, color: 'text-amber-400' },
          { label: 'Listos',     val: conteoMap['listo']      ?? 0, color: 'text-green-400' },
          { label: 'Entregados', val: conteoMap['entregado']  ?? 0, color: 'text-zinc-400'  },
        ].map(s => (
          <div key={s.label} className="card px-4 py-3">
            <p className="text-xs text-zinc-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-medium ${s.color}`}>{s.val}</p>
          </div>
        ))}
      </div>

      <form className="flex gap-2 mb-4 flex-wrap">
        <input name="q" defaultValue={sp.q} placeholder="Buscar cliente, placa, referencia..." className="input-field flex-1 min-w-48" />
        <select name="estado" defaultValue={sp.estado ?? ''} className="input-field w-auto">
          <option value="">Todos los estados</option>
          {Object.entries(ESTADO_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select name="tecnico" defaultValue={sp.tecnico ?? ''} className="input-field w-auto">
          <option value="">Todos los técnicos</option>
          {tecnicos.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>
        <select name="periodo" defaultValue={sp.periodo ?? ''} className="input-field w-auto">
          <option value="">Todo el tiempo</option>
          <option value="hoy">Hoy</option>
          <option value="semana">Esta semana</option>
          <option value="mes">Este mes</option>
          <option value="anio">Este año</option>
        </select>
        <button type="submit" className="btn-primary">Filtrar</button>
        <Link href="/historial" className="btn-secondary">Limpiar</Link>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2A2D3A]">
              {['#', 'Cliente / objeto', 'Servicios', 'Técnico', 'Ingreso', 'Estado', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trabajos.length === 0 && (
              <tr><td colSpan={7} className="text-center py-12 text-zinc-600 text-sm">No hay trabajos con esos filtros</td></tr>
            )}
            {trabajos.map(t => (
              <tr key={t.id} className="border-b border-[#1A1D27] hover:bg-[#1A1D27] transition-colors">
                <td className="px-4 py-3 text-zinc-600 text-xs">#{t.numero}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-zinc-200">{t.cliente.nombre}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${t.tipoObjeto === 'vehiculo' ? 'bg-blue-950/60 text-blue-300' : 'bg-purple-950/60 text-purple-300'}`}>
                      {t.tipoObjeto === 'vehiculo' ? 'Vehículo' : 'Pieza'}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {t.tipoObjeto === 'vehiculo'
                        ? [[t.marcaObjeto, t.modeloObjeto].filter(Boolean).join(' '), t.placa].filter(Boolean).join(' · ')
                        : [t.descripcionObj, t.referenciaPieza].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {t.servicios.slice(0, 2).map((s, i) => (
                      <span key={i} className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                        {SERVICIOS_LABELS[s.tipoServicio as TipoServicio] ?? s.tipoServicio}
                      </span>
                    ))}
                    {t.servicios.length > 2 && <span className="text-[10px] text-zinc-600">+{t.servicios.length - 2}</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-400 text-xs">{t.tecnico?.nombre ?? 'Sin asignar'}</td>
                <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                  {new Date(t.fechaIngreso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${ESTADO_CONFIG[t.estado]?.classes}`}>
                    {ESTADO_CONFIG[t.estado]?.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`/trabajos/${t.id}`} className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">Ver</Link>
                    {puedeEliminar && <EliminarTrabajo trabajoId={t.id} />}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPaginas > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-zinc-500">Página {pagina} de {totalPaginas}</span>
          <div className="flex gap-2">
            {pagina > 1 && <Link href={enlacePagina(pagina - 1)} className="btn-secondary text-xs px-3 py-1.5">← Anterior</Link>}
            {pagina < totalPaginas && <Link href={enlacePagina(pagina + 1)} className="btn-primary text-xs px-3 py-1.5">Siguiente →</Link>}
          </div>
        </div>
      )}
    </div>
  )
}
