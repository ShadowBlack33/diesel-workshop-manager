import { IonPage, IonRouterOutlet, IonSpinner, IonSplitPane } from '@ionic/react'
import { Navigate, Route } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { userRoutes } from './UserRoutes'
import { adminRoutes } from './AdminRoutes'
import Menu from '../components/shared/Menu'
import Login from '../pages/Login/Login'

/** Protege una ruta: exige sesión y, si se indica, un rol permitido */
function Protegida({ roles, children }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/login" replace />
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/tablero" replace />
  return children
}

function PantallaCarga() {
  return (
    <IonPage>
      <div style={{ height: '100%', display: 'grid', placeItems: 'center' }}>
        <IonSpinner name="crescent" color="primary" />
      </div>
    </IonPage>
  )
}

/** Rutas principales de la aplicación */
export default function AppRoutes() {
  const { usuario, cargando } = useAuth()

  if (cargando) return <PantallaCarga />

  return (
    <IonSplitPane contentId="contenido-principal" when="lg" disabled={!usuario}>
      {usuario && <Menu />}

      <IonRouterOutlet id="contenido-principal">
        <Route path="/login" element={<Login />} />

        {userRoutes.map(({ path, Componente }) => (
          <Route key={path} path={path} element={<Protegida><Componente /></Protegida>} />
        ))}

        {adminRoutes.map(({ path, Componente, roles }) => (
          <Route key={path} path={path} element={<Protegida roles={roles}><Componente /></Protegida>} />
        ))}

        <Route path="/" element={<Navigate to={usuario ? '/tablero' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </IonRouterOutlet>
    </IonSplitPane>
  )
}
