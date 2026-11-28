import {
  IonContent, IonFooter, IonIcon, IonItem, IonLabel, IonList, IonMenu, IonMenuToggle, useIonRouter,
} from '@ionic/react'
import { useLocation } from 'react-router-dom'
import { logOutOutline } from 'ionicons/icons'
import { useAuth } from '../../hooks/useAuth'
import { userRoutes } from '../../routes/UserRoutes'
import { adminRoutes } from '../../routes/AdminRoutes'
import { ROLES } from '../../helpers/constantes'
import { iniciales } from '../../helpers/formato'
import styles from './Menu.module.scss'

/** Menú lateral. Muestra solo las opciones permitidas para el rol del usuario */
export default function Menu() {
  const { usuario, cerrarSesion } = useAuth()
  const { pathname } = useLocation()
  const router = useIonRouter()

  const grupos = [
    { titulo: 'Taller', opciones: userRoutes.filter(r => r.enMenu) },
    { titulo: 'Administración', opciones: adminRoutes.filter(r => r.enMenu && r.roles.includes(usuario.rol)) },
  ].filter(g => g.opciones.length > 0)

  async function salir() {
    await cerrarSesion()
    router.push('/login', 'root', 'replace')
  }

  return (
    <IonMenu contentId="contenido-principal" type="overlay" className={styles.menu}>
      <IonContent>
        <div className={styles.cabecera}>
          <div className={styles.logo}>H<span>D</span></div>
          <div>
            <p className={styles.empresa}>Herramientas Diesel</p>
            <p className={styles.lema}>Ingeniería a su servicio</p>
          </div>
        </div>

        <div className={styles.usuario}>
          <div className={styles.avatar}>{iniciales(usuario.nombre)}</div>
          <div className={styles.datos}>
            <p className={styles.nombre}>{usuario.nombre}</p>
            <span className={`${styles.rol} ${styles[usuario.rol]}`}>{ROLES[usuario.rol]}</span>
          </div>
        </div>

        {grupos.map(grupo => (
          <IonList key={grupo.titulo} lines="none" className={styles.lista}>
            <p className={styles.grupo}>{grupo.titulo}</p>
            {grupo.opciones.map(op => {
              const activo = pathname.startsWith(op.path)
              return (
                <IonMenuToggle key={op.path} autoHide={false}>
                  <IonItem
                    routerLink={op.path}
                    routerDirection="root"
                    detail={false}
                    aria-current={activo ? 'page' : undefined}
                    className={`${styles.item} ${activo ? styles.activo : ''}`}>
                    <IonIcon slot="start" icon={op.icono} />
                    <IonLabel>{op.titulo}</IonLabel>
                  </IonItem>
                </IonMenuToggle>
              )
            })}
          </IonList>
        ))}
      </IonContent>

      <IonFooter className={styles.pie}>
        <IonMenuToggle autoHide={false}>
          <IonItem button lines="none" detail={false} onClick={salir} className={styles.salir}>
            <IonIcon slot="start" icon={logOutOutline} />
            <IonLabel>Cerrar sesión</IonLabel>
          </IonItem>
        </IonMenuToggle>
      </IonFooter>
    </IonMenu>
  )
}
