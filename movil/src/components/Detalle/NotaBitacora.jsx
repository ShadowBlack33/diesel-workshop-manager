import { IonIcon } from '@ionic/react'
import { createOutline, trashOutline, micOutline, locationOutline } from 'ionicons/icons'
import { ETAPAS } from '../../helpers/constantes'
import { haceCuanto } from '../../helpers/formato'
import MapaUbicacion from './MapaUbicacion'
import styles from './NotaBitacora.module.scss'

/** Una entrada de la bitácora: texto, audio y ubicación */
export default function NotaBitacora({ nota, puedeEditar, alEditar, alEliminar }) {
  const tieneUbicacion = nota.latitud != null && nota.longitud != null
  const editada = nota.updatedAt && new Date(nota.updatedAt) - new Date(nota.createdAt) > 5000

  return (
    <article className={`${styles.nota} ${nota.audioUrl ? styles.conAudio : ''}`}>
      <header className={styles.meta}>
        <span className={styles.autor}>{nota.usuario?.nombre}</span>
        <span className={styles.etapa}>{ETAPAS[nota.etapa] ?? nota.etapa}</span>
        <span className={styles.hora}>{haceCuanto(nota.createdAt)}{editada ? ' · editada' : ''}</span>
      </header>

      {nota.notaTexto && <p className={styles.texto}>{nota.notaTexto}</p>}

      {nota.audioUrl && (
        <div className={styles.audio}>
          <IonIcon icon={micOutline} />
          <audio controls preload="none" src={nota.audioUrl} />
        </div>
      )}

      {tieneUbicacion && (
        <>
          <p className={styles.ubicacion}>
            <IonIcon icon={locationOutline} /> Registrada en campo
          </p>
          <MapaUbicacion latitud={nota.latitud} longitud={nota.longitud} etiqueta={nota.usuario?.nombre} />
        </>
      )}

      {puedeEditar && (
        <footer className={styles.acciones}>
          <button type="button" onClick={() => alEditar(nota)}>
            <IonIcon icon={createOutline} /> Editar
          </button>
          <button type="button" className={styles.borrar} onClick={() => alEliminar(nota)}>
            <IonIcon icon={trashOutline} /> Eliminar
          </button>
        </footer>
      )}
    </article>
  )
}
