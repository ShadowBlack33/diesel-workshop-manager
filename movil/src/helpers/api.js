// Cliente HTTP para el backend (API REST del proyecto Next.js)

let baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
let token = null
let alExpirarSesion = null

export function configurarApi({ url, tokenSesion, onSesionExpirada } = {}) {
  if (url !== undefined) baseUrl = url.replace(/\/$/, '')
  if (tokenSesion !== undefined) token = tokenSesion
  if (onSesionExpirada !== undefined) alExpirarSesion = onSesionExpirada
}

export function urlServidor() {
  return baseUrl
}

export function urlPorDefecto() {
  return (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
}

export class ErrorApi extends Error {
  constructor(mensaje, status) {
    super(mensaje)
    this.status = status
  }
}

/** Convierte la respuesta de error de la API en un texto legible */
function mensajeDeError(datos, status) {
  if (typeof datos?.error === 'string') return datos.error
  const campos = datos?.error?.fieldErrors
  if (campos) {
    const [campo, errores] = Object.entries(campos)[0] ?? []
    if (campo) return `Revisa el campo "${campo}": ${errores?.[0] ?? 'inválido'}`
  }
  if (status === 0) return 'No hay conexión con el servidor'
  return `Error ${status} en el servidor`
}

export async function api(ruta, { method = 'GET', body, query } = {}) {
  const url = new URL(baseUrl + ruta)
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
    })
  }

  let res
  try {
    res = await fetch(url.toString(), {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor. Revisa la conexión o la URL del servidor.', 0)
  }

  const datos = await res.json().catch(() => null)

  if (res.status === 401 && token && alExpirarSesion) alExpirarSesion()
  if (!res.ok) throw new ErrorApi(mensajeDeError(datos, res.status), res.status)

  return datos
}

/**
 * Sube un archivo (foto o audio) directo a Cloudflare R2:
 * 1) pide URL firmada al backend  2) sube el archivo  3) avisa que terminó
 */
export async function subirArchivo({ trabajoId, momento = 'proceso', blob, extension, esAudio = false }) {
  const { sasUrl, urlFinal, fotoId } = await api('/api/fotos/upload', {
    method: 'POST',
    body: { trabajoId, momento, extension, esAudio },
  })

  let subida
  try {
    subida = await fetch(sasUrl, {
      method:  'PUT',
      headers: { 'Content-Type': blob.type || (esAudio ? 'audio/webm' : 'image/jpeg') },
      body:    blob,
    })
  } catch {
    subida = { ok: false }
  }

  if (!subida.ok) {
    // Si el archivo no subió, se borra el registro para no dejar fotos "fantasma"
    if (fotoId) await api(`/api/fotos/${fotoId}`, { method: 'DELETE' }).catch(() => {})
    throw new ErrorApi('No se pudo subir el archivo al almacenamiento', 0)
  }

  if (fotoId) await api(`/api/fotos/${fotoId}`, { method: 'POST' }).catch(() => {})
  return urlFinal
}
