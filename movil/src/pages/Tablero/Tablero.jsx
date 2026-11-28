import { useMemo, useState } from 'react'
import {
  IonContent, IonFab, IonFabButton, IonFabList, IonIcon, IonPage, IonRefresher,
  IonRefresherContent, IonSkeletonText, useIonRouter,
} from '@ionic/react'
import { addOutline, qrCodeOutline, createOutline } from 'ionicons/icons'
import { useAuth } from '../../hooks/useAuth'
import { useTrabajos } from '../../hooks/useTrabajos'
import { useVibracion } from '../../hooks/useVibracion'
import { esUrgente } from '../../helpers/formato'
import { ESTADOS } from '../../helpers/constantes'
import Cabecera from '../../components/shared/Cabecera'
import IndicadorTiempoReal from '../../components/shared/IndicadorTiempoReal'
import ResumenEstados from '../../components/Tablero/ResumenEstados'
import TarjetaTrabajo from '../../components/Tablero/TarjetaTrabajo'
import styles from './Tablero.module.scss'

export default function Tablero() {
  const { usuario, esAdmin, esTecnico } = useAuth()
  const router = useIonRouter()
  const { toque } = useVibracion()
  const { trabajos, cargando, error, desdeCache, recargar, estadoTiempoReal } = useTrabajos()

  const [estado, setEstado]       = useState('pendiente')
  const [soloMios, setSoloMios]   = useState(esTecnico)

  const visibles = useMemo(
    () => soloMios ? trabajos.filter(t => t.tecnico?.id === usuario.id) : trabajos,
    [trabajos, soloMios, usuario.id]
  )

  const conteos = useMemo(() => visibles.reduce((acc, t) => {
    acc[t.estado] = (acc[t.estado] ?? 0) + 1
    return acc
  }, {}), [visibles])

  // Primero las urgentes, luego las más antiguas
  const lista = useMemo(() => visibles
    .filter(t => t.estado === estado)
    .sort((a, b) =>
      Number(esUrgente(b)) - Number(esUrgente(a)) ||
      new Date(a.fechaIngreso) - new Date(b.fechaIngreso)),
  [visibles, estado])

  async function refrescar(e) {
    await recargar()
    e.detail.complete()
  }

  function elegirEstado(nuevo) {
    toque()
    setEstado(nuevo)
  }

  const primerNombre = usuario.nombre.replace(/^ing\.?\s+/i, '').split(' ')[0]

  return (
    <IonPage>
      <Cabecera
        titulo="Tablero"
        subtitulo={`${visibles.length} órdenes activas`}
        acciones={<IndicadorTiempoReal estado={estadoTiempoReal} />}
      />

      <IonContent className="ion-padding">
        <IonRefresher slot="fixed" onIonRefresh={refrescar}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="hd-contenedor">
          <div className={styles.saludo}>
            <h2>Hola, {primerNombre}</h2>
            <div className={styles.filtros}>
              <button
                className={`${styles.chip} ${!soloMios ? styles.chipActivo : ''}`}
                onClick={() => setSoloMios(false)}>
                Todas
              </button>
              <button
                className={`${styles.chip} ${soloMios ? styles.chipActivo : ''}`}
                onClick={() => setSoloMios(true)}>
                Asignadas a mí
              </button>
            </div>
          </div>

          {desdeCache && !error && <p className={styles.aviso}>Actualizando…</p>}
          {error && (
            <p className={styles.error}>
              {error}{trabajos.length > 0 && ' · Mostrando lo último guardado.'}
            </p>
          )}

          <ResumenEstados conteos={conteos} seleccionado={estado} alSeleccionar={elegirEstado} />

          <p className={styles.tituloLista}>
            <span className={`${styles.puntoEstado} ${styles[estado]}`} />
            {ESTADOS[estado].label}
            <span className={styles.cantidad}>{lista.length}</span>
          </p>

          {cargando && trabajos.length === 0 ? (
            [1, 2, 3].map(i => (
              <div key={i} className="hd-card">
                <IonSkeletonText animated style={{ width: '30%' }} />
                <IonSkeletonText animated style={{ width: '70%' }} />
                <IonSkeletonText animated style={{ width: '50%' }} />
              </div>
            ))
          ) : lista.length === 0 ? (
            <div className="hd-vacio">
              No hay órdenes en “{ESTADOS[estado].label}”{soloMios ? ' asignadas a ti' : ''}.
            </div>
          ) : (
            lista.map(t => (
              <TarjetaTrabajo key={t.id} trabajo={t} alTocar={() => router.push(`/trabajo/${t.id}`)} />
            ))
          )}
          <div style={{ height: 80 }} />
        </div>

        {esAdmin ? (
          <IonFab slot="fixed" vertical="bottom" horizontal="end">
            <IonFabButton aria-label="Acciones">
              <IonIcon icon={addOutline} />
            </IonFabButton>
            <IonFabList side="top">
              <IonFabButton routerLink="/escanear" aria-label="Escanear QR" title="Escanear QR">
                <IonIcon icon={qrCodeOutline} />
              </IonFabButton>
              <IonFabButton routerLink="/admin/nuevo" aria-label="Nueva orden" title="Nueva orden">
                <IonIcon icon={createOutline} />
              </IonFabButton>
            </IonFabList>
          </IonFab>
        ) : (
          <IonFab slot="fixed" vertical="bottom" horizontal="end">
            <IonFabButton routerLink="/escanear" aria-label="Escanear QR">
              <IonIcon icon={qrCodeOutline} />
            </IonFabButton>
          </IonFab>
        )}
      </IonContent>
    </IonPage>
  )
}
