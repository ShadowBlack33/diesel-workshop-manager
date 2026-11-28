import { useCallback, useEffect, useState } from 'react'
import {
  IonContent, IonFab, IonFabButton, IonIcon, IonModal, IonPage, IonRefresher,
  IonRefresherContent, IonSpinner, IonToggle,
} from '@ionic/react'
import { personAddOutline } from 'ionicons/icons'
import { api } from '../../helpers/api'
import { ROLES } from '../../helpers/constantes'
import { fechaCorta, iniciales } from '../../helpers/formato'
import { useAuth } from '../../hooks/useAuth'
import { useAviso } from '../../hooks/useAviso'
import Cabecera from '../../components/shared/Cabecera'
import FormularioUsuario from '../../components/Usuarios/FormularioUsuario'
import styles from './Usuarios.module.scss'

/** Gestión de usuarios: registro, activar y desactivar (solo gerente) */
export default function Usuarios() {
  const { usuario: yo } = useAuth()
  const aviso = useAviso()
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [formAbierto, setFormAbierto] = useState(false)

  const cargar = useCallback(async () => {
    try {
      setUsuarios(await api('/api/usuarios', { query: { todos: 1 } }))
    } catch (e) {
      aviso.error(e.message)
    } finally {
      setCargando(false)
    }
  }, [aviso])

  useEffect(() => { cargar() }, [cargar])

  async function alternarActivo(u, activo) {
    setUsuarios(lista => lista.map(x => x.id === u.id ? { ...x, activo } : x))
    try {
      await api(`/api/usuarios/${u.id}`, { method: 'PATCH', body: { activo } })
      aviso.exito(`${u.nombre} ${activo ? 'activado' : 'desactivado'}`)
    } catch (e) {
      setUsuarios(lista => lista.map(x => x.id === u.id ? { ...x, activo: !activo } : x))
      aviso.error(e.message)
    }
  }

  function alCrear(nuevo) {
    setFormAbierto(false)
    setUsuarios(lista => [...lista, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)))
    aviso.exito(`${nuevo.nombre} registrado`)
  }

  async function refrescar(e) {
    await cargar()
    e.detail.complete()
  }

  return (
    <IonPage>
      <Cabecera titulo="Usuarios" subtitulo={`${usuarios.filter(u => u.activo).length} activos`} />

      <IonContent className="ion-padding">
        <IonRefresher slot="fixed" onIonRefresh={refrescar}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="hd-contenedor" style={{ maxWidth: 1080 }}>
          {cargando ? (
            <div className="hd-vacio"><IonSpinner name="crescent" /></div>
          ) : (<div className={styles.grilla}>{usuarios.map(u => (
            <div key={u.id} className={`${styles.usuario} ${!u.activo ? styles.inactivo : ''}`}>
              <div className={`${styles.avatar} ${styles[u.rol]}`}>{iniciales(u.nombre)}</div>
              <div className={styles.datos}>
                <p className={styles.nombre}>
                  {u.nombre} {u.id === yo.id && <span className={styles.tu}>Tú</span>}
                </p>
                <p className={styles.email}>{u.email}</p>
                <p className={styles.meta}>
                  <span className={`${styles.rol} ${styles[u.rol]}`}>{ROLES[u.rol]}</span>
                  {u.createdAt && <span>desde {fechaCorta(u.createdAt)}</span>}
                </p>
              </div>
              {u.id !== yo.id && (
                <IonToggle
                  aria-label={`Usuario ${u.activo ? 'activo' : 'inactivo'}`}
                  checked={u.activo}
                  onIonChange={e => alternarActivo(u, e.detail.checked)}
                />
              )}
            </div>
          ))}</div>)}
          <div style={{ height: 80 }} />
        </div>

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={() => setFormAbierto(true)} aria-label="Registrar usuario">
            <IonIcon icon={personAddOutline} />
          </IonFabButton>
        </IonFab>

        <IonModal isOpen={formAbierto} onDidDismiss={() => setFormAbierto(false)}>
          <FormularioUsuario alCerrar={() => setFormAbierto(false)} alCrear={alCrear} />
        </IonModal>
      </IonContent>
    </IonPage>
  )
}
