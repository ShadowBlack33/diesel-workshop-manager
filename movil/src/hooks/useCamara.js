import { useCallback, useState } from 'react'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'

/**
 * Sensor: CÁMARA.
 * Abre la cámara del celular (o la galería) y devuelve la foto lista para subir.
 * En el PC usa la cámara web gracias a @ionic/pwa-elements.
 */
export function useCamara() {
  const [error, setError] = useState('')

  const tomarFoto = useCallback(async ({ desdeGaleria = false } = {}) => {
    setError('')
    try {
      const foto = await Camera.getPhoto({
        source:             desdeGaleria ? CameraSource.Photos : CameraSource.Camera,
        resultType:         CameraResultType.Uri,
        quality:            70,
        width:              1600,
        correctOrientation: true,
        saveToGallery:      false,
      })

      const respuesta = await fetch(foto.webPath)
      const blob = await respuesta.blob()
      const extension = (foto.format || 'jpeg').replace('jpg', 'jpeg') === 'jpeg' ? 'jpg' : foto.format

      if (blob.size > 10 * 1024 * 1024) {
        setError('La foto pesa más de 10MB')
        return null
      }
      return { blob, extension, vistaPrevia: foto.webPath }
    } catch (e) {
      const mensaje = String(e?.message ?? e)
      if (!/cancel/i.test(mensaje)) {
        setError(/denied|permission/i.test(mensaje)
          ? 'Debes permitir el acceso a la cámara'
          : 'No se pudo abrir la cámara')
      }
      return null
    }
  }, [])

  return { tomarFoto, error }
}
