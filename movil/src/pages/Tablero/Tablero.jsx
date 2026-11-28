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
import { ESTADOS, ESTADOS_ACTIVOS } from '../../helpers/constantes'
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

  // Órdenes de cada estado: primero las urgentes, luego las más antiguas
  const porEstado = useMemo(() => Object.fromEntries(ESTADOS_ACTIVOS.map(clave => [
    clave,
    visibles
      .filter(t => t.estado === clave)
      .sort((a, b) =>
        Number(esUrgente(b)) - Number(esUrgente(a)) ||
        new Date(a.fechaIngreso) - new Date(b.fechaIngreso)),
  ])), [visibles])

  const urgentes = useMemo(() => visibles.filter(esUrgente).length, [visibles])
  const hoy = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })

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

        <div className={`hd-contenedor ${styles.ancho}`}>
          <section className={styles.hero}>
            <div className={styles.heroTexto}>
              <p className={styles.fecha}>{hoy}</p>
              <h2>Hola, {primerNombre}</h2>
              <p className={styles.resumen}>
                <strong>{visibles.length}</strong> {visibles.length === 1 ? 'orden activa' : 'órdenes activas'}
                {urgentes > 0 && <> · <span className={styles.resumenUrgente}>{urgentes} {urgentes === 1 ? 'urgente' : 'urgentes'}</span></>}
                {(conteos.listo ?? 0) > 0 && <> · {conteos.listo} {conteos.listo === 1 ? 'lista' : 'listas'} para entregar</>}
              </p>
            </div>
            <div className={styles.filtros} role="group" aria-label="Filtrar órdenes">
              <button
                className={`${styles.chip} ${!soloMios ? styles.chipActivo : ''}`}
                aria-pressed={!soloMios}
                onClick={() => setSoloMios(false)}>
                Todas
              </button>
              <button
                className={`${styles.chip} ${soloMios ? styles.chipActivo : ''}`}
                aria-pressed={soloMios}
                onClick={() => setSoloMios(true)}>
                Asignadas a mí
              </button>
            </div>
            {visibles.length > 0 && (
              <div className={styles.barra} aria-hidden="true">
                {ESTADOS_ACTIVOS.map(clave => (conteos[clave] ?? 0) > 0 && (
                  <span key={clave} className={styles[clave]} style={{ flexGrow: conteos[clave] }} />
                ))}
              </div>
            )}
          </section>

          {desdeCache && !error && <p className={styles.aviso}>Actualizando…</p>}
          {error && (
            <p className={styles.error}>
              {error}{trabajos.length > 0 && ' · Mostrando lo último guardado.'}
            </p>
          )}

          <div className={styles.selector}>
            <ResumenEstados conteos={conteos} seleccionado={estado} alSeleccionar={elegirEstado} />
          </div>

          {/* En el celular se ve la columna elegida; en pantallas anchas, las tres como kanban */}
          <div className={styles.kanban}>
            {ESTADOS_ACTIVOS.map(clave => {
              const lista = porEstado[clave]
              return (
                <section
                  key={clave}
                  className={`${styles.columna} ${clave === estado ? styles.columnaActiva : ''}`}
                  aria-label={ESTADOS[clave].label}>
                  <p className={styles.tituloLista}>
                    <span className={`${styles.puntoEstado} ${styles[clave]}`} />
                    {ESTADOS[clave].label}
                    <span className={styles.cantidad}>{lista.length}</span>
                  </p>

                  {cargando && trabajos.length === 0 ? (
                    [1, 2, 3].map(i => (
                      <div key={i} className={`hd-card ${styles.esqueleto}`}>
                        <IonSkeletonText animated style={{ width: '30%' }} />
                        <IonSkeletonText animated style={{ width: '70%' }} />
                        <IonSkeletonText animated style={{ width: '50%' }} />
                      </div>
                    ))
                  ) : lista.length === 0 ? (
                    <div className={styles.vacio}>
                      <span className={`${styles.vacioPunto} ${styles[clave]}`} />
                      <p>Nada en “{ESTADOS[clave].label}”{soloMios ? ' asignado a ti' : ''}.</p>
                    </div>
                  ) : (
                    lista.map((t, i) => (
                      <TarjetaTrabajo key={t.id} trabajo={t} indice={i} alTocar={() => router.push(`/trabajo/${t.id}`)} />
                    ))
                  )}
                </section>
              )
            })}
          </div>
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
