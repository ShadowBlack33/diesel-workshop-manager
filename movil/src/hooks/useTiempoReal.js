import { useContext, useEffect, useRef } from 'react'
import { TiempoRealContext } from '../context/TiempoRealContext'

/**
 * Escucha los avisos en tiempo real.
 *   useTiempoReal((evento, payload) => { ... })
 * Devuelve el estado de la conexión: conectado | conectando | error | deshabilitado
 */
export function useTiempoReal(alRecibir) {
  const ctx = useContext(TiempoRealContext)
  const ref = useRef(alRecibir)

  useEffect(() => { ref.current = alRecibir }, [alRecibir])

  useEffect(() => {
    if (!ctx || !ref.current) return
    return ctx.suscribir((evento, payload) => ref.current?.(evento, payload))
  }, [ctx])

  return ctx?.estado ?? 'deshabilitado'
}
