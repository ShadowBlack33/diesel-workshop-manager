import { IonIcon } from '@ionic/react'
import { callOutline } from 'ionicons/icons'
import { fechaHora, nombreServicio, telefonoLink } from '../../helpers/formato'
import AsignarTecnico from './AsignarTecnico'
import styles from './InfoTrabajo.module.scss'

/** Datos de la orden: objeto, cliente, técnico, problema y servicios */
export default function InfoTrabajo({ trabajo, puedeAsignar, alActualizar }) {
  const esVehiculo = trabajo.tipoObjeto === 'vehiculo'

  const filas = [
    ['Tipo', esVehiculo ? 'Vehículo' : 'Pieza / componente'],
    esVehiculo ? null : ['Pieza', trabajo.descripcionObj],
    ['Marca', trabajo.marcaObjeto],
    esVehiculo ? ['Modelo', trabajo.modeloObjeto] : null,
    esVehiculo ? ['Placa', trabajo.placa] : ['Referencia', trabajo.referenciaPieza],
    esVehiculo && trabajo.kilometraje ? ['Kilometraje', `${trabajo.kilometraje.toLocaleString('es-CO')} km`] : null,
    ['Ingresó', fechaHora(trabajo.fechaIngreso)],
    ['Registró', trabajo.usuarioCreador?.nombre],
  ].filter(f => f && f[1])

  return (
    <>
      <section className="hd-card">
        <p className="hd-titulo-seccion">Cliente</p>
        <div className={styles.cliente}>
          <div>
            <p className={styles.nombreCliente}>{trabajo.cliente?.nombre}</p>
            <p className={styles.telefono}>{trabajo.cliente?.telefono}</p>
            {trabajo.cliente?.email && <p className={styles.telefono}>{trabajo.cliente.email}</p>}
          </div>
          {trabajo.cliente?.telefono && (
            <a className={styles.llamar} href={telefonoLink(trabajo.cliente.telefono)} aria-label="Llamar al cliente">
              <IonIcon icon={callOutline} />
            </a>
          )}
        </div>
      </section>

      <section className="hd-card">
        <p className="hd-titulo-seccion">Información</p>
        {filas.map(([k, v]) => (
          <div key={k} className={styles.fila}>
            <span className={styles.clave}>{k}</span>
            <span className={styles.valor}>{v}</span>
          </div>
        ))}
        <div className={`${styles.fila} ${styles.filaTecnico}`}>
          <span className={styles.clave}>Técnico</span>
          {puedeAsignar ? (
            <AsignarTecnico trabajoId={trabajo.id} tecnicoActual={trabajo.tecnico} alCambiar={alActualizar} />
          ) : (
            <span className={styles.valor}>{trabajo.tecnico?.nombre ?? 'Sin asignar'}</span>
          )}
        </div>
      </section>

      <section className="hd-card">
        <p className="hd-titulo-seccion">Problema reportado</p>
        <p className={styles.problema}>
          {trabajo.descripcionProb || <span className={styles.vacio}>Sin descripción</span>}
        </p>
        <div className={styles.servicios}>
          {trabajo.servicios?.map(s => (
            <span key={s.id ?? s.tipoServicio} className={styles.servicio}>{nombreServicio(s.tipoServicio)}</span>
          ))}
        </div>
      </section>
    </>
  )
}
