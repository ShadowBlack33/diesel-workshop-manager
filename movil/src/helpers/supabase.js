import { createClient } from '@supabase/supabase-js'

// Supabase se usa solo para el TIEMPO REAL (Realtime Broadcast).
// Los datos se leen y escriben a través de la API propia (Next.js),
// así cada acción pasa por el login y los permisos por rol.

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const CANAL_TALLER = 'taller-diesel'

export const EVENTOS = [
  'trabajo_creado',
  'trabajo_actualizado',
  'trabajo_eliminado',
  'bitacora_cambio',
  'foto_cambio',
]

/** La llave es válida si existe y no es el texto de ejemplo del .env.example */
function llaveValida(valor) {
  return valor.length > 20 && !/pega[_-]?aqui/i.test(valor)
}

export const tiempoRealConfigurado = /^https:\/\/.+\.supabase\.co$/.test(url) && llaveValida(key)

if (!tiempoRealConfigurado) {
  console.warn('[HD Taller] Tiempo real desactivado: revisa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el .env')
}

export const supabase = tiempoRealConfigurado
  ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  : null
