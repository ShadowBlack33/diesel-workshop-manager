import { IonIcon, IonRippleEffect } from '@ionic/react'
import { personOutline, timeOutline, alertCircle } from 'ionicons/icons'
import { descripcionObjeto, esUrgente, iniciales, nombreServicio, tiempoTranscurrido } from '../../helpers/formato'
import styles from './TarjetaTrabajo.module.scss'

/** Tarjeta de una orden en el tablero */
export default function TarjetaTrabajo({ trabajo, alTocar, indice = 0 }) {
  const urgente = esUrgente(trabajo)
  const servicios = trabajo.servicios ?? []

  return (
    <button
      type="button"
      onClick={() => alTocar(trabajo)}
      style={{ animationDelay: `${Math.min(indice, 8) * 40}ms` }}
      className={`ion-activatable ${styles.tarjeta} ${styles[trabajo.estado]} ${urgente ? styles.urgente : ''}`}>
      <div className={styles.fila}>
        <span className={styles.numero}>#{trabajo.numero}</span>
        {urgente && (
          <span className={styles.alerta}>
            <IonIcon icon={alertCircle} /> Sin asignar +24h
          </span>
        )}
        <span className={`${styles.tipo} ${trabajo.tipoObjeto === 'vehiculo' ? styles.vehiculo : styles.pieza}`}>
          {trabajo.tipoObjeto === 'vehiculo' ? 'Vehículo' : 'Pieza'}
        </span>
      </div>

      <p className={styles.cliente}>{trabajo.cliente?.nombre}</p>
      <p className={styles.objeto}>{descripcionObjeto(trabajo)}</p>

      {servicios.length > 0 && (
        <div className={styles.servicios}>
          {servicios.slice(0, 3).map((s, i) => (
            <span key={i} className={styles.servicio}>{nombreServicio(s.tipoServicio)}</span>
          ))}
          {servicios.length > 3 && <span className={styles.mas}>+{servicios.length - 3}</span>}
        </div>
      )}

      <div className={styles.pie}>
        {trabajo.tecnico ? (
          <span className={styles.tecnico}>
            <span className={styles.avatar} aria-hidden="true">{iniciales(trabajo.tecnico.nombre)}</span>
            {trabajo.tecnico.nombre}
          </span>
        ) : (
          <span className={styles.sinAsignar}>
            <IonIcon icon={personOutline} /> Sin asignar
          </span>
        )}
        <span>
          <IonIcon icon={timeOutline} /> {tiempoTranscurrido(trabajo.fechaIngreso).replace(/^(alrededor de|menos de|casi|más de) /, "")}
        </span>
      </div>
      <IonRippleEffect />
    </button>
  )
}
