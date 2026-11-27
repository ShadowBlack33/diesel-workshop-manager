// Formato del código QR que se imprime y se pega en el vehículo o la pieza:
//   HDTALLER:<id-del-trabajo>
// También se aceptan links de la app web (/trabajos/<id>) o solo el número de orden.

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

export const PREFIJO_QR = 'HDTALLER:'

export function contenidoQr(trabajoId) {
  return `${PREFIJO_QR}${trabajoId}`
}

/** Devuelve { id } o { numero } según lo que traiga el QR, o null si no sirve */
export function interpretarQr(texto = '') {
  const limpio = texto.trim()
  const uuid = limpio.match(UUID)
  if (uuid) return { id: uuid[0].toLowerCase() }

  const numero = limpio.replace(/^#/, '')
  if (/^\d{1,8}$/.test(numero)) return { numero: parseInt(numero, 10) }

  return null
}
