import { useState } from 'react'
import {
  IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonModal, IonSegment, IonSegmentButton,
  IonLabel, IonSpinner, IonTitle, IonToolbar, useIonAlert,
} from '@ionic/react'
import { cameraOutline, imagesOutline, closeOutline, trashOutline } from 'ionicons/icons'
import { api, subirArchivo } from '../../helpers/api'
import { MOMENTOS_FOTO } from '../../helpers/constantes'
import { haceCuanto } from '../../helpers/formato'
import { useCamara } from '../../hooks/useCamara'
import { useVibracion } from '../../hooks/useVibracion'
import { useAviso } from '../../hooks/useAviso'
import styles from './GaleriaFotos.module.scss'

/** Fotos de la orden por etapa: entrada, proceso y salida (sensor: cámara) */
export default function GaleriaFotos({ trabajoId, fotos = [], alCambiar }) {
  const [momento, setMomento]   = useState('entrada')
  const [subiendo, setSubiendo] = useState(false)
  const [abierta, setAbierta]   = useState(null)
  const { tomarFoto, error: errorCamara } = useCamara()
  const { exito, toque } = useVibracion()
  const aviso = useAviso()
  const [confirmar] = useIonAlert()

  const delMomento = fotos.filter(f => f.momento === momento)
  const conteo = (m) => fotos.filter(f => f.momento === m).length

  async function agregar(desdeGaleria) {
    const foto = await tomarFoto({ desdeGaleria })
    if (!foto) return
    setSubiendo(true)
    try {
      await subirArchivo({ trabajoId, momento, blob: foto.blob, extension: foto.extension })
      exito()
      aviso.exito(`Foto de ${MOMENTOS_FOTO[momento].toLowerCase()} guardada`)
      alCambiar?.()
    } catch (e) {
      aviso.error(e.message)
    } finally {
      setSubiendo(false)
    }
  }

  function eliminar(foto) {
    confirmar({
      header:  'Eliminar foto',
      message: '¿Seguro que quieres eliminar esta foto?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar', role: 'destructive',
          handler: async () => {
            try {
              await api(`/api/fotos/${foto.id}`, { method: 'DELETE' })
              toque()
              setAbierta(null)
              alCambiar?.()
            } catch (e) {
              aviso.error(e.message)
            }
          },
        },
      ],
    })
  }

  return (
    <section className="hd-card">
      <p className="hd-titulo-seccion">
        <span>Fotos</span>
        <span>{fotos.length}</span>
      </p>

      <IonSegment value={momento} onIonChange={e => setMomento(e.detail.value)} className={styles.segmento}>
        {Object.entries(MOMENTOS_FOTO).map(([clave, label]) => (
          <IonSegmentButton key={clave} value={clave}>
            <IonLabel>{label} ({conteo(clave)})</IonLabel>
          </IonSegmentButton>
        ))}
      </IonSegment>

      <div className={styles.grid}>
        {delMomento.map(foto => (
          <button key={foto.id} type="button" className={styles.miniatura} onClick={() => setAbierta(foto)}>
            <img src={foto.urlBlob} alt={`Foto de ${momento}`} loading="lazy" />
          </button>
        ))}
        {delMomento.length === 0 && !subiendo && (
          <div className={styles.sinFotos}>Sin fotos de {MOMENTOS_FOTO[momento].toLowerCase()}</div>
        )}
        {subiendo && (
          <div className={`${styles.miniatura} ${styles.cargando}`}>
            <IonSpinner name="crescent" />
          </div>
        )}
      </div>

      <div className={styles.acciones}>
        <IonButton expand="block" disabled={subiendo} onClick={() => agregar(false)}>
          <IonIcon slot="start" icon={cameraOutline} />
          Tomar foto
        </IonButton>
        <IonButton expand="block" fill="outline" disabled={subiendo} onClick={() => agregar(true)}>
          <IonIcon slot="start" icon={imagesOutline} />
          Galería
        </IonButton>
      </div>
      {errorCamara && <p className={styles.error}>{errorCamara}</p>}

      <IonModal isOpen={!!abierta} onDidDismiss={() => setAbierta(null)}>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonButton onClick={() => setAbierta(null)} aria-label="Cerrar">
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonButtons>
            <IonTitle>{abierta && MOMENTOS_FOTO[abierta.momento]}</IonTitle>
            <IonButtons slot="end">
              <IonButton color="danger" onClick={() => eliminar(abierta)} aria-label="Eliminar foto">
                <IonIcon icon={trashOutline} />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          {abierta && (
            <div className={styles.visor}>
              <img src={abierta.urlBlob} alt="Foto ampliada" />
              <p>Subida por {abierta.usuario?.nombre ?? '—'} · {haceCuanto(abierta.createdAt)}</p>
            </div>
          )}
        </IonContent>
      </IonModal>
    </section>
  )
}
