import { useState } from 'react'
import { useIonAlert } from '@ionic/react'
import { api } from '../../helpers/api'
import { ESTADOS } from '../../helpers/constantes'
import { useVibracion } from '../../hooks/useVibracion'
import { useAviso } from '../../hooks/useAviso'
import styles from './SelectorEstado.module.scss'

/** Semáforo para cambiar el estado de la orden. Vibra al confirmar el cambio */
export default function SelectorEstado({ trabajoId, estado, alCambiar }) {
  const [guardando, setGuardando] = useState(false)
  const [confirmar] = useIonAlert()
  const { impacto, error: vibrarError } = useVibracion()
  const aviso = useAviso()

  async function cambiar(nuevo) {
    if (nuevo === estado || guardando) return
    setGuardando(true)
    try {
      const actualizado = await api(`/api/trabajos/${trabajoId}`, { method: 'PATCH', body: { estado: nuevo } })
      impacto()
      alCambiar?.(actualizado)
      aviso.exito(`Estado: ${ESTADOS[nuevo].label}`)
    } catch (e) {
      vibrarError()
      aviso.error(e.message)
    } finally {
      setGuardando(false)
    }
  }

  function elegir(nuevo) {
    if (nuevo === 'entregado') {
      confirmar({
        header:  'Marcar como entregado',
        message: 'La orden sale del tablero y pasa al historial. ¿Confirmas que ya se entregó al cliente?',
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Entregado', handler: () => cambiar(nuevo) },
        ],
      })
      return
    }
    cambiar(nuevo)
  }

  const claves = Object.keys(ESTADOS)
  const indiceActual = Math.max(0, claves.indexOf(estado))

  return (
    <div
      className={styles.selector}
      role="radiogroup"
      aria-label="Estado de la orden"
      style={{ '--progreso': indiceActual / (claves.length - 1), '--color-actual': ESTADOS[estado]?.hex }}>
      {claves.map((clave, i) => (
        <button
          key={clave}
          type="button"
          role="radio"
          aria-checked={estado === clave}
          disabled={guardando}
          onClick={() => elegir(clave)}
          className={`${styles.opcion} ${styles[clave]} ${i < indiceActual ? styles.hecho : ''} ${estado === clave ? styles.activo : ''}`}>
          <span className={styles.luz} />
          {ESTADOS[clave].label}
        </button>
      ))}
    </div>
  )
}
