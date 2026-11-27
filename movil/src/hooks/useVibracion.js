import { useCallback } from 'react'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

/** Sensor / actuador de vibración (haptics). En el navegador usa navigator.vibrate */
export function useVibracion() {
  const seguro = (fn) => async (...args) => {
    try { await fn(...args) } catch { /* el dispositivo no soporta vibración */ }
  }

  const toque = useCallback(seguro(() => Haptics.impact({ style: ImpactStyle.Light })), [])
  const impacto = useCallback(seguro(() => Haptics.impact({ style: ImpactStyle.Medium })), [])
  const exito = useCallback(seguro(() => Haptics.notification({ type: NotificationType.Success })), [])
  const error = useCallback(seguro(() => Haptics.notification({ type: NotificationType.Error })), [])
  const notificar = useCallback(seguro(() => Haptics.vibrate({ duration: 400 })), [])

  return { toque, impacto, exito, error, notificar }
}
