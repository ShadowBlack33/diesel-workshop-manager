import { IonApp, setupIonicReact } from '@ionic/react'
import { IonReactRouter } from '@ionic/react-router'

import { AuthProvider } from './context/AuthContext'
import { ConexionProvider } from './context/ConexionContext'
import { TiempoRealProvider } from './context/TiempoRealContext'
import AppRoutes from './routes/AppRoutes'

/* Estilos base de Ionic */
import '@ionic/react/css/core.css'
import '@ionic/react/css/normalize.css'
import '@ionic/react/css/structure.css'
import '@ionic/react/css/typography.css'
import '@ionic/react/css/padding.css'
import '@ionic/react/css/flex-utils.css'
import '@ionic/react/css/display.css'
import '@ionic/react/css/text-alignment.css'
import '@ionic/react/css/palettes/dark.always.css'

/* Tema de Herramientas Diesel */
import './theme/variables.css'
import './theme/global.scss'
import 'leaflet/dist/leaflet.css'

setupIonicReact({ mode: 'md' })

export default function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <AuthProvider>
          <ConexionProvider>
            <TiempoRealProvider>
              <AppRoutes />
            </TiempoRealProvider>
          </ConexionProvider>
        </AuthProvider>
      </IonReactRouter>
    </IonApp>
  )
}
