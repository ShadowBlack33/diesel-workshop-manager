import { useRef } from 'react'
import { useParams } from 'react-router-dom'
import {
  IonButton, IonContent, IonIcon, IonPage, IonRefresher, IonRefresherContent, IonSkeletonText,
  useIonAlert, useIonRouter,
} from '@ionic/react'
import { trashOutline } from 'ionicons/icons'
import { useAuth } from '../../hooks/useAuth'
import { useTrabajo } from '../../hooks/useTrabajo'
import { useTiempoReal } from '../../hooks/useTiempoReal'
import { useAviso } from '../../hooks/useAviso'
import { api } from '../../helpers/api'
import { descripcionObjeto } from '../../helpers/formato'
import Cabecera from '../../components/shared/Cabecera'
import IndicadorTiempoReal from '../../components/shared/IndicadorTiempoReal'
import ResumenOrden from '../../components/Detalle/ResumenOrden'
import SelectorEstado from '../../components/Detalle/SelectorEstado'
import InfoTrabajo from '../../components/Detalle/InfoTrabajo'
import GaleriaFotos from '../../components/Detalle/GaleriaFotos'
import Bitacora from '../../components/Detalle/Bitacora'
import EtiquetaQr from '../../components/Detalle/EtiquetaQr'
import styles from './DetalleTrabajo.module.scss'

export default function DetalleTrabajo() {
  const { id } = useParams()
  const { usuario, esAdmin, esGerente } = useAuth()
  const router = useIonRouter()
  const aviso = useAviso()
  const [confirmar] = useIonAlert()
  const { trabajo, setTrabajo, cargando, error, eliminado, desdeCache, recargar } = useTrabajo(id)
  const estadoTiempoReal = useTiempoReal(null)
  const contenido = useRef(null)

  // Accesos rápidos de la tarjeta principal: baja hasta la sección elegida
  async function irA(seccion) {
    const el = document.getElementById(`detalle-${seccion}`)
    if (!el || !contenido.current) return
    const scroll = await contenido.current.getScrollElement()
    const y = el.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - 12
    contenido.current.scrollToPoint(0, y, 450)
  }

  // El PATCH devuelve solo algunos campos: se mezclan con lo que ya hay y se recarga
  function alActualizar(parcial) {
    if (parcial) {
      setTrabajo(prev => prev && ({
        ...prev,
        estado:      parcial.estado ?? prev.estado,
        tecnicoId:   parcial.tecnicoId,
        tecnico:     parcial.tecnico ?? null,
        fechaCierre: parcial.fechaCierre,
      }))
    }
    recargar()
  }

  async function refrescar(e) {
    await recargar()
    e.detail.complete()
  }

  function eliminarOrden() {
    confirmar({
      header:  `Eliminar orden #${trabajo.numero}`,
      message: 'Se borrarán también las fotos y la bitácora. Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar', role: 'destructive',
          handler: async () => {
            try {
              await api(`/api/trabajos/${trabajo.id}`, { method: 'DELETE' })
              aviso.exito('Orden eliminada')
              router.push('/tablero', 'root', 'replace')
            } catch (e) {
              aviso.error(e.message)
            }
          },
        },
      ],
    })
  }

  return (
    <IonPage>
      <Cabecera
        titulo={trabajo ? `Orden #${trabajo.numero}` : 'Orden'}
        subtitulo={trabajo ? descripcionObjeto(trabajo) : undefined}
        atras="/tablero"
        acciones={<IndicadorTiempoReal estado={estadoTiempoReal} />}
      />

      <IonContent className="ion-padding" ref={contenido}>
        <IonRefresher slot="fixed" onIonRefresh={refrescar}>
          <IonRefresherContent />
        </IonRefresher>

        <div className={`hd-contenedor ${styles.ancho}`}>
          {eliminado ? (
            <div className="hd-vacio">
              <p>Esta orden ya no existe (fue eliminada).</p>
              <IonButton onClick={() => router.push('/tablero', 'root', 'replace')}>Volver al tablero</IonButton>
            </div>
          ) : cargando && !trabajo ? (
            [1, 2, 3].map(i => (
              <div key={i} className="hd-card">
                <IonSkeletonText animated style={{ width: '40%' }} />
                <IonSkeletonText animated style={{ width: '90%' }} />
                <IonSkeletonText animated style={{ width: '70%' }} />
              </div>
            ))
          ) : !trabajo ? (
            <p className={styles.error}>{error || 'No se pudo cargar la orden'}</p>
          ) : (
            <>
              {error && desdeCache && <p className={styles.error}>{error} · Mostrando lo último guardado.</p>}

              <ResumenOrden trabajo={trabajo} alIr={irA} />

              <div className={styles.columnas}>
                <div className={styles.columna}>
                  <section className="hd-card">
                    <p className="hd-titulo-seccion">Estado</p>
                    <SelectorEstado trabajoId={trabajo.id} estado={trabajo.estado} alCambiar={alActualizar} />
                  </section>

                  <InfoTrabajo trabajo={trabajo} puedeAsignar={esAdmin} alActualizar={alActualizar} />
                </div>

                <div className={styles.columna}>
                  <div id="detalle-fotos">
                    <GaleriaFotos trabajoId={trabajo.id} fotos={trabajo.fotos} alCambiar={recargar} />
                  </div>
                  <div id="detalle-bitacora">
                    <Bitacora trabajoId={trabajo.id} notas={trabajo.bitacoras} usuario={usuario} alCambiar={recargar} />
                  </div>
                  <div id="detalle-qr">
                    <EtiquetaQr trabajoId={trabajo.id} numero={trabajo.numero} />
                  </div>
                </div>
              </div>

              {esGerente && (
                <IonButton expand="block" fill="clear" color="danger" onClick={eliminarOrden} className={styles.eliminar}>
                  <IonIcon slot="start" icon={trashOutline} />
                  Eliminar orden
                </IonButton>
              )}
              <div style={{ height: 24 }} />
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  )
}
