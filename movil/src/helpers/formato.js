import { formatDistanceToNow, format } from 'date-fns'
import { es } from 'date-fns/locale'
import { SERVICIOS, HORAS_URGENCIA } from './constantes'

/** "hace 3 horas" */
export function haceCuanto(fecha) {
  if (!fecha) return ''
  return formatDistanceToNow(new Date(fecha), { locale: es, addSuffix: true })
}

/** "3 días" (sin "hace") */
export function tiempoTranscurrido(fecha) {
  if (!fecha) return ''
  return formatDistanceToNow(new Date(fecha), { locale: es })
}

/** "26 jun 2026, 3:30 p. m." */
export function fechaHora(fecha) {
  if (!fecha) return ''
  return format(new Date(fecha), "d MMM yyyy, h:mm a", { locale: es })
}

/** "26 jun 2026" */
export function fechaCorta(fecha) {
  if (!fecha) return ''
  return format(new Date(fecha), 'd MMM yyyy', { locale: es })
}

/** Descripción corta del vehículo o la pieza */
export function descripcionObjeto(t) {
  if (!t) return ''
  const partes = t.tipoObjeto === 'vehiculo'
    ? [[t.marcaObjeto, t.modeloObjeto].filter(Boolean).join(' '), t.placa]
    : [[t.descripcionObj, t.marcaObjeto].filter(Boolean).join(' '), t.referenciaPieza]
  return partes.filter(Boolean).join(' · ') || 'Sin descripción'
}

export function nombreServicio(clave) {
  return SERVICIOS[clave] ?? clave
}

/** "Jose David Mesa" → "JD" (ignora "Ing.") */
export function iniciales(nombre = '') {
  return nombre
    .replace(/^(ing|dr|sr|sra)\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0])
    .join('')
    .toUpperCase() || '?'
}

/** Orden pendiente, sin técnico y con más de X horas → urgente */
export function esUrgente(t) {
  if (t.estado !== 'pendiente' || t.tecnico) return false
  const horas = (Date.now() - new Date(t.fechaIngreso).getTime()) / 36e5
  return horas > HORAS_URGENCIA
}

/** Quita espacios y deja solo números para links tel: */
export function telefonoLink(tel = '') {
  return `tel:${tel.replace(/[^\d+]/g, '')}`
}
