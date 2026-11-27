import { addCircleOutline, timeOutline, peopleOutline } from 'ionicons/icons'
import NuevoTrabajo from '../pages/NuevoTrabajo/NuevoTrabajo'
import Historial from '../pages/Historial/Historial'
import Usuarios from '../pages/Usuarios/Usuarios'

/**
 * Rutas administrativas. Cada una indica qué roles pueden entrar.
 * Si un técnico intenta abrirlas, se le redirige al tablero.
 */
export const adminRoutes = [
  {
    path: '/admin/nuevo', Componente: NuevoTrabajo,
    titulo: 'Nueva orden', icono: addCircleOutline, enMenu: true,
    roles: ['gerente', 'secretaria'],
  },
  {
    path: '/admin/historial', Componente: Historial,
    titulo: 'Historial', icono: timeOutline, enMenu: true,
    roles: ['gerente', 'secretaria'],
  },
  {
    path: '/admin/usuarios', Componente: Usuarios,
    titulo: 'Usuarios', icono: peopleOutline, enMenu: true,
    roles: ['gerente'],
  },
]
