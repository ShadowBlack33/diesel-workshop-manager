import { useState } from 'react'
import { IonButton, IonContent, IonIcon, IonPage, IonSpinner, useIonAlert, useIonRouter } from '@ionic/react'
import {
  wifiOutline, cloudOfflineOutline, radioOutline, phonePortraitOutline, locationOutline,
  saveOutline, logOutOutline, serverOutline,
} from 'ionicons/icons'
import { Capacitor } from '@capacitor/core'
import { useAuth } from '../../hooks/useAuth'
import { useConexion } from '../../hooks/useConexion'
import { useTiempoReal } from '../../hooks/useTiempoReal'
import { useVibracion } from '../../hooks/useVibracion'
import { useUbicacion } from '../../hooks/useUbicacion'
import { useAviso } from '../../hooks/useAviso'
import { ROLES } from '../../helpers/constantes'
import { iniciales } from '../../helpers/formato'
import { limpiarSesion } from '../../helpers/almacenamiento'
import Cabecera from '../../components/shared/Cabecera'
import IndicadorTiempoReal from '../../components/shared/IndicadorTiempoReal'
import MapaUbicacion from '../../components/Detalle/MapaUbicacion'
import styles from './Perfil.module.scss'

const TIPOS_RED = { wifi: 'Wi-Fi', cellular: 'Datos móviles', none: 'Sin conexión', unknown: 'Desconocida' }

export default function Perfil() {
  const { usuario, servidor, cerrarSesion } = useAuth()
  const { conectado, tipo } = useConexion()
  const estadoTiempoReal = useTiempoReal(null)
  const { impacto, exito } = useVibracion()
  const ubicacion = useUbicacion()
  const aviso = useAviso()
  const router = useIonRouter()
  const [confirmar] = useIonAlert()
  const [punto, setPunto] = useState(null)

  async function probarVibracion() {
    await impacto()
    setTimeout(exito, 300)
  }

  async function probarGps() {
    const p = await ubicacion.obtener()
    if (p) setPunto(p)
  }

  async function salir() {
    await cerrarSesion()
    router.push('/login', 'root', 'replace')
  }

  function borrarMemoria() {
    confirmar({
      header:  'Borrar datos guardados',
      message: 'Se borra la caché del tablero y de las órdenes. Tendrás que iniciar sesión de nuevo.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Borrar', role: 'destructive',
          handler: async () => {
            await limpiarSesion()
            aviso.info('Memoria del dispositivo limpia')
            await salir()
          },
        },
      ],
    })
  }

  return (
    <IonPage>
      <Cabecera titulo="Mi perfil" />

      <IonContent className="ion-padding">
        <div className="hd-contenedor">
          <section className={`hd-card ${styles.perfil}`}>
            <div className={`${styles.avatar} ${styles[usuario.rol]}`}>{iniciales(usuario.nombre)}</div>
            <div>
              <p className={styles.nombre}>{usuario.nombre}</p>
              <p className={styles.email}>{usuario.email}</p>
              <span className={`${styles.rol} ${styles[usuario.rol]}`}>{ROLES[usuario.rol]}</span>
            </div>
          </section>

          <section className="hd-card">
            <p className="hd-titulo-seccion">Sensores y servicios del dispositivo</p>

            <div className={styles.sensor}>
              <IonIcon icon={conectado ? wifiOutline : cloudOfflineOutline} className={conectado ? styles.ok : styles.mal} />
              <div className={styles.sensorTexto}>
                <b>Red</b>
                <span>{conectado ? `Conectado · ${TIPOS_RED[tipo] ?? tipo}` : 'Sin conexión'}</span>
              </div>
            </div>

            <div className={styles.sensor}>
              <IonIcon icon={radioOutline} className={estadoTiempoReal === 'conectado' ? styles.ok : styles.mal} />
              <div className={styles.sensorTexto}>
                <b>Tiempo real</b>
                <span>Supabase Realtime</span>
              </div>
              <IndicadorTiempoReal estado={estadoTiempoReal} />
            </div>

            <div className={styles.sensor}>
              <IonIcon icon={phonePortraitOutline} className={styles.ok} />
              <div className={styles.sensorTexto}>
                <b>Vibración</b>
                <span>Confirma cambios de estado y escaneos</span>
              </div>
              <IonButton size="small" fill="outline" onClick={probarVibracion}>Probar</IonButton>
            </div>

            <div className={styles.sensor}>
              <IonIcon icon={locationOutline} className={punto ? styles.ok : ''} />
              <div className={styles.sensorTexto}>
                <b>GPS</b>
                <span>
                  {punto ? `Precisión ±${punto.precision} m` : ubicacion.error || 'Ubicación de servicios en campo'}
                </span>
              </div>
              <IonButton size="small" fill="outline" onClick={probarGps} disabled={ubicacion.buscando}>
                {ubicacion.buscando ? <IonSpinner name="dots" /> : 'Probar'}
              </IonButton>
            </div>
            {punto && <MapaUbicacion latitud={punto.latitud} longitud={punto.longitud} etiqueta="Estás aquí" alto={170} />}

            <div className={styles.sensor}>
              <IonIcon icon={saveOutline} className={styles.ok} />
              <div className={styles.sensorTexto}>
                <b>Memoria</b>
                <span>Sesión y últimas órdenes guardadas en el dispositivo</span>
              </div>
              <IonButton size="small" fill="outline" color="medium" onClick={borrarMemoria}>Borrar</IonButton>
            </div>
          </section>

          <section className="hd-card">
            <p className="hd-titulo-seccion">Aplicación</p>
            <div className={styles.fila}><span>Plataforma</span><b>{Capacitor.getPlatform()}</b></div>
            <div className={styles.fila}><span>Versión</span><b>1.0.0</b></div>
            <div className={styles.fila}>
              <span><IonIcon icon={serverOutline} /> Servidor</span>
              <b className={styles.servidor}>{servidor}</b>
            </div>
          </section>

          <IonButton expand="block" fill="outline" color="danger" onClick={salir} className={styles.salir}>
            <IonIcon slot="start" icon={logOutOutline} />
            Cerrar sesión
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  )
}
