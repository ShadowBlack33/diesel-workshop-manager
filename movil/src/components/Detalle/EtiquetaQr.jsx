import { useEffect, useState } from 'react'
import { IonButton, IonIcon } from '@ionic/react'
import { downloadOutline } from 'ionicons/icons'
import QRCode from 'qrcode'
import { contenidoQr } from '../../helpers/qr'
import styles from './EtiquetaQr.module.scss'

/** Código QR de la orden para imprimir y pegar en el vehículo o la pieza */
export default function EtiquetaQr({ trabajoId, numero }) {
  const [imagen, setImagen] = useState('')

  useEffect(() => {
    QRCode.toDataURL(contenidoQr(trabajoId), {
      margin: 1,
      width:  360,
      color:  { dark: '#0F1117', light: '#FFFFFF' },
    }).then(setImagen).catch(() => setImagen(''))
  }, [trabajoId])

  if (!imagen) return null

  return (
    <section className={`hd-card ${styles.etiqueta}`}>
      <img src={imagen} alt={`Código QR de la orden ${numero}`} className={styles.qr} />
      <div className={styles.textos}>
        <p className={styles.titulo}>Etiqueta QR · Orden #{numero}</p>
        <p className={styles.ayuda}>
          Pégala en el vehículo o la pieza. Al escanearla desde la app se abre esta orden.
        </p>
        <IonButton size="small" fill="outline" href={imagen} download={`orden-${numero}-qr.png`}>
          <IonIcon slot="start" icon={downloadOutline} />
          Descargar
        </IonButton>
      </div>
    </section>
  )
}
