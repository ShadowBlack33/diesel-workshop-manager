import { IonBackButton, IonButtons, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/react'
import BannerConexion from './BannerConexion'
import styles from './Cabecera.module.scss'

/**
 * Barra superior de cada pantalla.
 * - atras: muestra botón de volver (con ruta por defecto)
 * - acciones: botones a la derecha
 */
export default function Cabecera({ titulo, subtitulo, atras, acciones }) {
  return (
    <IonHeader className={styles.header}>
      <IonToolbar className={styles.toolbar}>
        <IonButtons slot="start">
          {atras ? <IonBackButton defaultHref={atras} text="" /> : <IonMenuButton />}
        </IonButtons>
        <IonTitle>
          <div className={styles.titulo}>{titulo}</div>
          {subtitulo && <div className={styles.subtitulo}>{subtitulo}</div>}
        </IonTitle>
        {acciones && <IonButtons slot="end">{acciones}</IonButtons>}
      </IonToolbar>
      <BannerConexion />
    </IonHeader>
  )
}
