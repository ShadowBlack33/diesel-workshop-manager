import { useState } from 'react'
import {
  IonButton, IonButtons, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonSelect,
  IonSelectOption, IonSpinner, IonTitle, IonToolbar,
} from '@ionic/react'
import { api } from '../../helpers/api'
import { ROLES } from '../../helpers/constantes'
import styles from './FormularioUsuario.module.scss'

/** Registro de un usuario nuevo (se abre en un modal) */
export default function FormularioUsuario({ alCerrar, alCrear }) {
  const [datos, setDatos] = useState({ nombre: '', email: '', password: '', rol: 'tecnico' })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const campo = (nombre) => ({
    value: datos[nombre],
    onIonInput: e => setDatos(d => ({ ...d, [nombre]: e.detail.value ?? '' })),
  })

  async function guardar(e) {
    e.preventDefault()
    setError('')
    if (datos.nombre.trim().length < 3) return setError('Escribe el nombre completo')
    if (!/^\S+@\S+\.\S+$/.test(datos.email)) return setError('Escribe un email válido')
    if (datos.password.length < 6) return setError('La contraseña debe tener mínimo 6 caracteres')

    setGuardando(true)
    try {
      const nuevo = await api('/api/usuarios', { method: 'POST', body: datos })
      alCrear(nuevo)
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={alCerrar}>Cancelar</IonButton>
          </IonButtons>
          <IonTitle>Registrar usuario</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <form onSubmit={guardar} className={styles.formulario}>
          <IonInput className={styles.input} fill="outline" label="Nombre completo" labelPlacement="stacked"
            placeholder="Ing. Walter Mesa T." {...campo('nombre')} />
          <IonInput className={styles.input} fill="outline" label="Email" labelPlacement="stacked"
            type="email" inputmode="email" placeholder="correo@herramientasdiesel.com" {...campo('email')} />
          <IonInput className={styles.input} fill="outline" label="Contraseña inicial" labelPlacement="stacked"
            type="password" placeholder="Mínimo 6 caracteres" {...campo('password')}>
            <IonInputPasswordToggle slot="end" />
          </IonInput>
          <IonSelect className={styles.input} fill="outline" label="Rol" labelPlacement="stacked"
            interface="popover" value={datos.rol}
            onIonChange={e => setDatos(d => ({ ...d, rol: e.detail.value }))}>
            {Object.entries(ROLES).map(([k, v]) => <IonSelectOption key={k} value={k}>{v}</IonSelectOption>)}
          </IonSelect>

          {error && <p className={styles.error}>{error}</p>}

          <IonButton type="submit" expand="block" disabled={guardando} className={styles.boton}>
            {guardando ? <IonSpinner name="dots" /> : 'Registrar'}
          </IonButton>
        </form>
      </IonContent>
    </>
  )
}
