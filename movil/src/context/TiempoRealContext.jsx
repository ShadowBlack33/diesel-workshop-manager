import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useIonRouter, useIonToast } from '@ionic/react'
import { supabase, CANAL_TALLER, EVENTOS } from '../helpers/supabase'
import { useAuth } from '../hooks/useAuth'
import { useVibracion } from '../hooks/useVibracion'

export const TiempoRealContext = createContext(null)

/**
 * Conexión en tiempo real con Supabase Realtime.
 * Un solo canal para toda la app; cada pantalla se suscribe con el hook useTiempoReal.
 * Cuando el backend guarda un cambio, envía un aviso y todas las apps abiertas se actualizan.
 */
export function TiempoRealProvider({ children }) {
  const { usuario } = useAuth()
  const [estado, setEstado] = useState(supabase ? 'conectando' : 'deshabilitado')
  const oyentes = useRef(new Set())
  const [mostrarToast] = useIonToast()
  const router = useIonRouter()
  const { notificar } = useVibracion()

  const suscribir = useCallback((oyente) => {
    oyentes.current.add(oyente)
    return () => oyentes.current.delete(oyente)
  }, [])

  // Aviso cuando a este técnico le asignan una orden
  const avisarAsignacion = useCallback((evento, payload) => {
    if (!usuario || payload?.tecnicoId !== usuario.id) return
    const esAsignacion =
      (evento === 'trabajo_actualizado' && payload.asignado) || evento === 'trabajo_creado'
    if (!esAsignacion) return

    notificar()
    mostrarToast({
      header:   'Nueva orden asignada',
      message:  `Te asignaron la orden #${payload.numero ?? ''}`,
      duration: 6000,
      position: 'top',
      color:    'primary',
      buttons:  [{ text: 'Ver', handler: () => router.push(`/trabajo/${payload.id}`) }],
    })
  }, [usuario, mostrarToast, router, notificar])

  const refAviso = useRef(avisarAsignacion)
  useEffect(() => { refAviso.current = avisarAsignacion }, [avisarAsignacion])

  useEffect(() => {
    if (!supabase || !usuario) return

    let canal = supabase.channel(CANAL_TALLER)
    EVENTOS.forEach(evento => {
      canal = canal.on('broadcast', { event: evento }, ({ payload }) => {
        refAviso.current(evento, payload)
        oyentes.current.forEach(fn => {
          try { fn(evento, payload) } catch (e) { console.error(e) }
        })
      })
    })

    canal.subscribe(status => {
      if (status === 'SUBSCRIBED') setEstado('conectado')
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setEstado('error')
      else if (status === 'CLOSED') setEstado('desconectado')
    })

    return () => { supabase.removeChannel(canal) }
  }, [usuario])

  const valor = useMemo(() => ({ estado, suscribir }), [estado, suscribir])
  return <TiempoRealContext.Provider value={valor}>{children}</TiempoRealContext.Provider>
}
