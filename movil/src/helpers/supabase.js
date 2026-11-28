import { createClient } from '@supabase/supabase-js'

// Supabase se usa solo para el TIEMPO REAL (Realtime Broadcast).
// Los datos se leen y escriben a través de la API propia (Next.js),
// así cada acción pasa por el login y los permisos por rol.

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const CANAL_TALLER = 'taller-diesel'

export const EVENTOS = [
  'trabajo_creado',
  'trabajo_actualizado',
  'trabajo_eliminado',
  'bitacora_cambio',
  'foto_cambio',
]

export const supabase = url && key && !key.startsWith('pega-aqui')
  ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  : null
