import { ESTADOS, ESTADOS_ACTIVOS } from '../../helpers/constantes'
import styles from './ResumenEstados.module.scss'

/**
 * Semáforo: tres botones con el conteo de órdenes por estado.
 * El seleccionado filtra la lista del tablero.
 */
export default function ResumenEstados({ conteos, seleccionado, alSeleccionar }) {
  return (
    <div className={styles.semaforo} role="tablist">
      {ESTADOS_ACTIVOS.map(clave => {
        const activo = seleccionado === clave
        return (
          <button
            key={clave}
            role="tab"
            aria-selected={activo}
            onClick={() => alSeleccionar(clave)}
            className={`${styles.luz} ${styles[clave]} ${activo ? styles.activo : ''}`}>
            <span className={styles.punto} />
            <span className={styles.numero}>{conteos[clave] ?? 0}</span>
            <span className={styles.etiqueta}>{ESTADOS[clave].label}</span>
          </button>
        )
      })}
    </div>
  )
}
