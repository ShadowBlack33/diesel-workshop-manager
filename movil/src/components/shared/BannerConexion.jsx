import { IonIcon } from '@ionic/react'
import { cloudOfflineOutline } from 'ionicons/icons'
import { useConexion } from '../../hooks/useConexion'
import styles from './BannerConexion.module.scss'

/** Aviso cuando el dispositivo se queda sin internet (sensor de red) */
export default function BannerConexion() {
  const { conectado } = useConexion()
  if (conectado) return null

  return (
    <div className={styles.banner} role="status">
      <IonIcon icon={cloudOfflineOutline} />
      <span>Sin conexión · mostrando lo último guardado. Los cambios no se pueden enviar.</span>
    </div>
  )
}
