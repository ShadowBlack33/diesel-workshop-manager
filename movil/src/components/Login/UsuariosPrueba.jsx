import { IonIcon } from '@ionic/react'
import { briefcaseOutline, documentTextOutline, constructOutline, flaskOutline } from 'ionicons/icons'
import { USUARIOS_DEMO } from '../../helpers/usuariosDemo'
import styles from './UsuariosPrueba.module.scss'

const ICONOS = {
  gerente:    briefcaseOutline,
  secretaria: documentTextOutline,
  tecnico:    constructOutline,
}

/**
 * ⚠️ SOLO VERSIÓN UNIVERSITARIA
 * Accesos rápidos con usuarios de prueba para que el profesor evalúe cada rol.
 */
export default function UsuariosPrueba({ alElegir, deshabilitado }) {
  return (
    <section className={styles.caja}>
      <div className={styles.titulo}>
        <IonIcon icon={flaskOutline} />
        <span>Usuarios de prueba</span>
      </div>
      <p className={styles.ayuda}>Entra con un rol para probar la app. Contraseña: <b>Demo2026</b></p>

      <div className={styles.lista}>
        {USUARIOS_DEMO.map(u => (
          <button
            key={u.rol}
            type="button"
            disabled={deshabilitado}
            onClick={() => alElegir(u)}
            className={`${styles.opcion} ${styles[u.rol]}`}>
            <IonIcon icon={ICONOS[u.rol]} className={styles.icono} />
            <span className={styles.textos}>
              <span className={styles.rol}>{u.titulo}</span>
              <span className={styles.descripcion}>{u.descripcion}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
