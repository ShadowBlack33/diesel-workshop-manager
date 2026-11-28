import { useMemo } from 'react'
import { useIonToast } from '@ionic/react'

/** Mensajes cortos en pantalla (toasts) */
export function useAviso() {
  const [mostrar] = useIonToast()

  return useMemo(() => ({
    exito: (mensaje) => mostrar({ message: mensaje, duration: 2200, position: 'bottom', color: 'success' }),
    error: (mensaje) => mostrar({ message: mensaje, duration: 3500, position: 'bottom', color: 'danger' }),
    info:  (mensaje) => mostrar({ message: mensaje, duration: 2500, position: 'bottom', color: 'medium' }),
  }), [mostrar])
}
