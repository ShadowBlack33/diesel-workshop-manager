import styles from './IndicadorTiempoReal.module.scss'

const TEXTOS = {
  conectado:     'En vivo',
  conectando:    'Conectando',
  error:         'Sin tiempo real',
  desconectado:  'Sin tiempo real',
  deshabilitado: 'Tiempo real apagado',
}

/** Puntito que indica si la pantalla se está actualizando en tiempo real */
export default function IndicadorTiempoReal({ estado }) {
  return (
    <span className={`${styles.indicador} ${styles[estado] ?? ''}`} title={TEXTOS[estado]}>
      <span className={styles.punto} />
      {TEXTOS[estado] ?? estado}
    </span>
  )
}
