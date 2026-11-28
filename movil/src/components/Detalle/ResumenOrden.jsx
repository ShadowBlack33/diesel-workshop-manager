import { IonIcon } from '@ionic/react'
import { callOutline, cameraOutline, chatbubbleEllipsesOutline, qrCodeOutline, timeOutline } from 'ionicons/icons'
import { ESTADOS } from '../../helpers/constantes'
import { descripcionObjeto, esUrgente, iniciales, telefonoLink, tiempoTranscurrido } from '../../helpers/formato'
import styles from './ResumenOrden.module.scss'

/**
 * Tarjeta principal del detalle: número, cliente, objeto, estado actual
 * y accesos rápidos a llamar, la bitácora, las fotos y la etiqueta QR.
 */
export default function ResumenOrden({ trabajo, alIr }) {
  const estado = ESTADOS[trabajo.estado]
  const urgente = esUrgente(trabajo)
  const tel = trabajo.cliente?.telefono

  const acciones = [
    tel && { clave: 'llamar', texto: 'Llamar', icono: callOutline, href: telefonoLink(tel) },
    { clave: 'bitacora', texto: 'Nota', icono: chatbubbleEllipsesOutline },
    { clave: 'fotos', texto: 'Foto', icono: cameraOutline },
    { clave: 'qr', texto: 'QR', icono: qrCodeOutline },
  ].filter(Boolean)

  return (
    <section className={`${styles.resumen} ${styles[trabajo.estado]}`}>
      <div className={styles.cabecera}>
        <span className={styles.numero}>
          <small>Orden</small>#{trabajo.numero}
        </span>
        <span className={styles.estado}>
          <span className={styles.luz} />
          {estado?.label}
        </span>
      </div>

      <h2 className={styles.cliente}>{trabajo.cliente?.nombre}</h2>
      <p className={styles.objeto}>
        <span className={`${styles.tipo} ${trabajo.tipoObjeto === 'vehiculo' ? styles.vehiculo : styles.pieza}`}>
          {trabajo.tipoObjeto === 'vehiculo' ? 'Vehículo' : 'Pieza'}
        </span>
        {descripcionObjeto(trabajo)}
      </p>

      <div className={styles.meta}>
        <span>
          <IonIcon icon={timeOutline} /> Ingresó hace {tiempoTranscurrido(trabajo.fechaIngreso)}
        </span>
        {trabajo.tecnico ? (
          <span>
            <span className={styles.avatar} aria-hidden="true">{iniciales(trabajo.tecnico.nombre)}</span>
            {trabajo.tecnico.nombre}
          </span>
        ) : (
          <span className={styles.sinAsignar}>{urgente ? 'Sin técnico · +24 h' : 'Sin técnico asignado'}</span>
        )}
      </div>

      <nav className={styles.acciones} aria-label="Acciones rápidas">
        {acciones.map(a => a.href ? (
          <a key={a.clave} href={a.href} className={`${styles.accion} ${styles.accionLlamar}`}>
            <IonIcon icon={a.icono} />
            <span>{a.texto}</span>
          </a>
        ) : (
          <button key={a.clave} type="button" className={styles.accion} onClick={() => alIr?.(a.clave)}>
            <IonIcon icon={a.icono} />
            <span>{a.texto}</span>
          </button>
        ))}
      </nav>
    </section>
  )
}
