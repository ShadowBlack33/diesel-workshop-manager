import { gridOutline, qrCodeOutline, personCircleOutline } from 'ionicons/icons'
import Tablero from '../pages/Tablero/Tablero'
import DetalleTrabajo from '../pages/DetalleTrabajo/DetalleTrabajo'
import Escanear from '../pages/Escanear/Escanear'
import Perfil from '../pages/Perfil/Perfil'

/**
 * Rutas para cualquier usuario con sesión iniciada
 * (gerente, secretaria y técnico).
 */
export const userRoutes = [
  { path: '/tablero',     Componente: Tablero,        titulo: 'Tablero',     icono: gridOutline,         enMenu: true },
  { path: '/escanear',    Componente: Escanear,       titulo: 'Escanear QR', icono: qrCodeOutline,       enMenu: true },
  { path: '/perfil',      Componente: Perfil,         titulo: 'Mi perfil',   icono: personCircleOutline, enMenu: true },
  { path: '/trabajo/:id', Componente: DetalleTrabajo, titulo: 'Detalle de orden' },
]
