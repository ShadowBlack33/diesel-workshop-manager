import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../helpers/api'
import { CLAVES, guardar, leer } from '../helpers/almacenamiento'
import { useTiempoReal } from './useTiempoReal'

/** Detalle de una orden, con bitácora y fotos, sincronizado en tiempo real */
export function useTrabajo(id) {
  const [trabajo, setTrabajo]       = useState(null)
  const [cargando, setCargando]     = useState(true)
  const [error, setError]           = useState('')
  const [eliminado, setEliminado]   = useState(false)
  const [desdeCache, setDesdeCache] = useState(false)
  const temporizador = useRef(null)

  const recargar = useCallback(async () => {
    if (!id) return
    try {
      const datos = await api(`/api/trabajos/${id}`)
      setTrabajo(datos)
      setDesdeCache(false)
      setError('')
      await guardar(CLAVES.cacheTrabajo(id), datos)
    } catch (e) {
      if (e.status === 404) setEliminado(true)
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [id])

  useEffect(() => {
    setTrabajo(null)
    setCargando(true)
    setEliminado(false)
    ;(async () => {
      const cache = await leer(CLAVES.cacheTrabajo(id))
      if (cache) {
        setTrabajo(cache)
        setDesdeCache(true)
        setCargando(false)
      }
      recargar()
    })()
  }, [id, recargar])

  useTiempoReal((evento, payload) => {
    const esDeEsta = payload?.id === id || payload?.trabajoId === id
    if (!esDeEsta) return
    if (evento === 'trabajo_eliminado') {
      setEliminado(true)
      return
    }
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(recargar, 250)
  })

  useEffect(() => () => clearTimeout(temporizador.current), [])

  return { trabajo, setTrabajo, cargando, error, eliminado, desdeCache, recargar }
}
