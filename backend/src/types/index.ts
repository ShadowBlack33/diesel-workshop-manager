// Tipos compartidos del panel web (coinciden con los enums de prisma/schema.prisma)

export type Rol           = 'gerente' | 'secretaria' | 'tecnico'
export type EstadoTrabajo = 'pendiente' | 'en_proceso' | 'listo' | 'entregado'
export type TipoObjeto    = 'vehiculo' | 'pieza'
export type MomentoFoto   = 'entrada' | 'proceso' | 'salida'
export type EtapaBitacora = 'diagnostico' | 'inspeccion' | 'reparacion' | 'prueba' | 'entrega'
export type TipoServicio =
  | 'common_rail' | 'diagnostico_scanner' | 'reparacion_bomba_convencional'
  | 'reparacion_bomba_electronica' | 'rectificadora' | 'motor' | 'mantenimiento_preventivo'
  | 'plantas_electricas' | 'turboalimentadores' | 'inyectores' | 'lavado_tanque'
  | 'heui' | 'cummins' | 'eup'

export interface BitacoraItem {
  id:         string
  notaTexto?: string | null
  audioUrl?:  string | null
  etapa:      EtapaBitacora
  latitud?:   number | null
  longitud?:  number | null
  createdAt:  string | Date
  updatedAt:  string | Date
  usuario:    { id: string; nombre: string; rol: Rol }
}

export const SERVICIOS_LABELS: Record<TipoServicio, string> = {
  common_rail:                   'Common Rail',
  diagnostico_scanner:           'Diagnóstico scanner',
  reparacion_bomba_convencional: 'Bomba convencional',
  reparacion_bomba_electronica:  'Bomba electrónica',
  rectificadora:                 'Rectificadora',
  motor:                         'Motor (diesel, gasolina, gas)',
  mantenimiento_preventivo:      'Mantenimiento preventivo',
  plantas_electricas:            'Planta eléctrica',
  turboalimentadores:            'Turboalimentador',
  inyectores:                    'Inyectores',
  lavado_tanque:                 'Lavado de tanque',
  heui:                          'HEUI',
  cummins:                       'Cummins',
  eup:                           'EUP',
}

export const ROLES_LABELS: Record<Rol, string> = {
  gerente:    'Gerente',
  secretaria: 'Secretaria',
  tecnico:    'Técnico',
}
