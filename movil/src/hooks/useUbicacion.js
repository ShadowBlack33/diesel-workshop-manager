import { useCallback, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'

/**
 * Sensor: GPS / GEOLOCALIZACIÓN.
 * Registra dónde se hizo un trabajo en campo (ingenios, plantas eléctricas, etc.)
 */
export function useUbicacion() {
  const [buscando, setBuscando] = useState(false)
  const [error, setError]       = useState('')

  const obtener = useCallback(async () => {
    setError('')
    setBuscando(true)
    try {
      if (Capacitor.isNativePlatform()) {
        const permiso = await Geolocation.checkPermissions()
        if (permiso.location !== 'granted') {
          const pedido = await Geolocation.requestPermissions({ permissions: ['location'] })
          if (pedido.location !== 'granted') throw new Error('permission denied')
        }
      }
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout:            15000,
        maximumAge:         30000,
      })
      return {
        latitud:   pos.coords.latitude,
        longitud:  pos.coords.longitude,
        precision: Math.round(pos.coords.accuracy),
      }
    } catch (e) {
      const mensaje = String(e?.message ?? e)
      setError(/denied|permission/i.test(mensaje)
        ? 'Debes permitir el acceso a la ubicación'
        : 'No se pudo obtener la ubicación')
      return null
    } finally {
      setBuscando(false)
    }
  }, [])

  return { obtener, buscando, error }
}
