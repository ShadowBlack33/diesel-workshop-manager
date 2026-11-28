import { useEffect, useState } from 'react'
import {
  IonButton, IonContent, IonIcon, IonInput, IonInputPasswordToggle, IonPage, IonSpinner,
  useIonRouter,
} from '@ionic/react'
import { serverOutline, chevronDownOutline, chevronUpOutline } from 'ionicons/icons'
import { useAuth } from '../../hooks/useAuth'
import { useVibracion } from '../../hooks/useVibracion'
import { MODO_DEMO } from '../../helpers/usuariosDemo'
import { urlPorDefecto } from '../../helpers/api'
import UsuariosPrueba from '../../components/Login/UsuariosPrueba'
import BannerConexion from '../../components/shared/BannerConexion'
import styles from './Login.module.scss'

export default function Login() {
  const { usuario, iniciarSesion, servidor, cambiarServidor } = useAuth()
  const router = useIonRouter()
  const { exito, error: vibrarError } = useVibracion()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [entrando, setEntrando] = useState(false)

  const [verServidor, setVerServidor] = useState(false)
  const [urlServidor, setUrlServidor] = useState(servidor)

  useEffect(() => { setUrlServidor(servidor) }, [servidor])

  // Si ya hay sesión guardada, ir directo al tablero
  useEffect(() => {
    if (usuario) router.push('/tablero', 'root', 'replace')
  }, [usuario]) // eslint-disable-line react-hooks/exhaustive-deps

  async function entrar(correo, clave) {
    setError('')
    setEntrando(true)
    try {
      await iniciarSesion(correo, clave)
      exito()
    } catch (e) {
      setError(e.message)
      vibrarError()
    } finally {
      setEntrando(false)
    }
  }

  function enviar(e) {
    e.preventDefault()
    if (!email || !password) {
      setError('Escribe tu email y contraseña')
      return
    }
    entrar(email, password)
  }

  async function guardarServidor() {
    await cambiarServidor(urlServidor)
    setVerServidor(false)
  }

  return (
    <IonPage>
      <BannerConexion />
      <IonContent className={styles.contenido}>
        <div className={styles.centro}>
          <div className={styles.marca}>
            <div className={styles.logo}>H<span>D</span></div>
            <h1 className={styles.nombre}>Herramientas Diesel</h1>
            <p className={styles.lema}>Gestión de taller · Ingeniería a su servicio</p>
          </div>

          <form onSubmit={enviar} className={styles.tarjeta}>
            <IonInput
              label="Email"
              labelPlacement="stacked"
              fill="outline"
              type="email"
              inputmode="email"
              autocomplete="email"
              placeholder="tu@correo.com"
              value={email}
              onIonInput={e => setEmail(e.detail.value ?? '')}
              className={styles.campo}
            />
            <IonInput
              label="Contraseña"
              labelPlacement="stacked"
              fill="outline"
              type="password"
              autocomplete="current-password"
              placeholder="••••••••"
              value={password}
              onIonInput={e => setPassword(e.detail.value ?? '')}
              className={styles.campo}>
              <IonInputPasswordToggle slot="end" />
            </IonInput>

            {error && <p className={styles.error}>{error}</p>}

            <IonButton type="submit" expand="block" disabled={entrando} className={styles.boton}>
              {entrando ? <IonSpinner name="dots" /> : 'Entrar'}
            </IonButton>
          </form>

          {MODO_DEMO && (
            <UsuariosPrueba
              deshabilitado={entrando}
              alElegir={u => { setEmail(u.email); setPassword(u.password); entrar(u.email, u.password) }}
            />
          )}

          <button type="button" className={styles.servidorToggle} onClick={() => setVerServidor(v => !v)}>
            <IonIcon icon={serverOutline} />
            <span>Servidor: {servidor.replace(/^https?:\/\//, '')}</span>
            <IonIcon icon={verServidor ? chevronUpOutline : chevronDownOutline} />
          </button>

          {verServidor && (
            <div className={styles.servidor}>
              <IonInput
                label="URL del backend"
                labelPlacement="stacked"
                fill="outline"
                type="url"
                value={urlServidor}
                placeholder="http://192.168.1.15:3000"
                onIonInput={e => setUrlServidor(e.detail.value ?? '')}
              />
              <p className={styles.ayudaServidor}>
                En el celular usa la IP del PC donde corre el backend, o la URL desplegada.
              </p>
              <div className={styles.accionesServidor}>
                <IonButton fill="clear" size="small" onClick={() => setUrlServidor(urlPorDefecto())}>
                  Restablecer
                </IonButton>
                <IonButton size="small" onClick={guardarServidor}>Guardar</IonButton>
              </div>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  )
}
