import { Preferences } from '@capacitor/preferences'

// Memoria del dispositivo (Capacitor Preferences).
// En Android usa SharedPreferences; en el navegador usa localStorage.

export const CLAVES = {
  sesion:        'hd_sesion',
  servidor:      'hd_servidor',
  cacheTablero:  'hd_cache_tablero',
  cacheTrabajo:  (id) => `hd_cache_trabajo_${id}`,
  ultimoEscaneo: 'hd_ultimo_escaneo',
}

export async function guardar(clave, valor) {
  await Preferences.set({ key: clave, value: JSON.stringify(valor) })
}

export async function leer(clave, porDefecto = null) {
  const { value } = await Preferences.get({ key: clave })
  if (value == null) return porDefecto
  try {
    return JSON.parse(value)
  } catch {
    return porDefecto
  }
}

export async function borrar(clave) {
  await Preferences.remove({ key: clave })
}

/** Borra todo lo de la sesión pero conserva la URL del servidor */
export async function limpiarSesion() {
  const servidor = await leer(CLAVES.servidor)
  await Preferences.clear()
  if (servidor) await guardar(CLAVES.servidor, servidor)
}
