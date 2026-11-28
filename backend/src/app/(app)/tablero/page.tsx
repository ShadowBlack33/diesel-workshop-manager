import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/prisma/client'
import TablonKanban from '@/components/trabajos/TablonKanban'

export const dynamic = 'force-dynamic'

export default async function TableroPage() {
  const session = await getServerSession(authOptions)
  const user    = session!.user as any

  const include = { cliente: true, tecnico: { select: { nombre: true } }, servicios: true }

  const [pendientes, enProceso, listos] = await Promise.all([
    prisma.trabajo.findMany({ where: { estado: 'pendiente' },  orderBy: { fechaIngreso: 'asc' }, include }),
    prisma.trabajo.findMany({ where: { estado: 'en_proceso' }, orderBy: { fechaIngreso: 'asc' }, include }),
    prisma.trabajo.findMany({ where: { estado: 'listo' },      orderBy: { updatedAt: 'desc' },   include }),
  ])

  const puedeCrear = ['gerente', 'secretaria'].includes(user.rol)
  const total = pendientes.length + enProceso.length + listos.length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Tablero de trabajos</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{total} trabajos activos</p>
        </div>
        {puedeCrear && (
          <Link href="/trabajos/nuevo" className="btn-primary flex items-center gap-1.5">+ Nuevo trabajo</Link>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total activos', val: total,             color: 'text-zinc-100'  },
          { label: 'Pendientes',    val: pendientes.length, color: 'text-red-400'   },
          { label: 'En proceso',    val: enProceso.length,  color: 'text-amber-400' },
          { label: 'Listos',        val: listos.length,     color: 'text-green-400' },
        ].map(s => (
          <div key={s.label} className="card px-4 py-3">
            <p className="text-xs text-zinc-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-medium ${s.color}`}>{s.val}</p>
          </div>
        ))}
      </div>

      <TablonKanban
        pendientes={JSON.parse(JSON.stringify(pendientes))}
        en_proceso={JSON.parse(JSON.stringify(enProceso))}
        listos={JSON.parse(JSON.stringify(listos))}
      />
    </div>
  )
}
