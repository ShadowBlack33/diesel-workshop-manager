import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../helpers/api'
import { CLAVES, guardar, leer } from '../helpers/almacenamiento'
import { useTiempoReal } from './useTiempoReal'

/**
 * Órdenes activas para el tablero.
 * - Muestra primero lo guardado en memoria (funciona sin internet)
 * - Luego trae lo último del servidor
 * - Se actualiza solo cuando llega un aviso en tiempo real
 */
export function useTrabajos() {
  const [trabajos, setTrabajos]     = useState([])
  const [cargando, setCargando]     = useState(true)
  const [error, setError]           = useState('')
  const [desdeCache, setDesdeCache] = useState(false)
  const temporizador = useRef(null)

  const recargar = useCallback(async () => {
    try {
      const datos = await api('/api/trabajos', { query: { activos: 1, limite: 200 } })
      setTrabajos(datos.trabajos)
      setDesdeCache(false)
      setError('')
      await guardar(CLAVES.cacheTablero, { trabajos: datos.trabajos, en: Date.now() })
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    (async () => {
      const cache = await leer(CLAVES.cacheTablero)
      if (cache?.trabajos) {
        setTrabajos(cache.trabajos)
        setDesdeCache(true)
        setCargando(false)
      }
      recargar()
    })()
  }, [recargar])

  // Agrupa varios avisos seguidos en una sola recarga
  const estadoTiempoReal = useTiempoReal((evento) => {
    if (!evento.startsWith('trabajo_')) return
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(recargar, 300)
  })

  useEffect(() => () => clearTimeout(temporizador.current), [])

  return { trabajos, cargando, error, desdeCache, recargar, estadoTiempoReal }
}
