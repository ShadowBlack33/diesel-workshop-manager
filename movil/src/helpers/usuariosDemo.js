// ⚠️ SOLO VERSIÓN UNIVERSITARIA
// Usuarios de prueba para que el profesor pueda entrar y probar cada rol.
// Se crean en la base de datos con el script seed-demo.js del backend.
// Se muestran en el login solo si VITE_MODO_DEMO=true

export const MODO_DEMO = import.meta.env.VITE_MODO_DEMO === 'true'

export const USUARIOS_DEMO = [
  {
    rol:         'gerente',
    titulo:      'Gerente',
    descripcion: 'Acceso total: órdenes, historial, usuarios',
    email:       'demo.gerente@hdtaller.com',
    password:    'Demo2026',
  },
  {
    rol:         'secretaria',
    titulo:      'Secretaria',
    descripcion: 'Crea órdenes, asigna técnicos, historial',
    email:       'demo.secretaria@hdtaller.com',
    password:    'Demo2026',
  },
  {
    rol:         'tecnico',
    titulo:      'Técnico',
    descripcion: 'Estados, fotos, bitácora con audio y GPS',
    email:       'demo.tecnico@hdtaller.com',
    password:    'Demo2026',
  },
]
