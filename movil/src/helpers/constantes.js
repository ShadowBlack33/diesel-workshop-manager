// Catálogos compartidos por toda la app

export const SERVICIOS = {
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

// Semáforo de estados
export const ESTADOS = {
  pendiente:  { label: 'Pendiente',  color: 'danger',  hex: '#E24B4A' },
  en_proceso: { label: 'En proceso', color: 'warning', hex: '#EF9F27' },
  listo:      { label: 'Listo',      color: 'success', hex: '#639922' },
  entregado:  { label: 'Entregado',  color: 'medium',  hex: '#8A8F9C' },
}

export const ESTADOS_ACTIVOS = ['pendiente', 'en_proceso', 'listo']

export const ETAPAS = {
  diagnostico: 'Diagnóstico',
  inspeccion:  'Inspección',
  reparacion:  'Reparación',
  prueba:      'Prueba',
  entrega:     'Entrega',
}

export const MOMENTOS_FOTO = {
  entrada: 'Entrada',
  proceso: 'Proceso',
  salida:  'Salida',
}

export const ROLES = {
  gerente:    'Gerente',
  secretaria: 'Secretaria',
  tecnico:    'Técnico',
}

export const ROLES_ADMIN = ['gerente', 'secretaria']

export const MARCAS_VEHICULO = [
  'Chevrolet', 'Renault', 'KIA', 'Hyundai', 'Nissan', 'Toyota', 'Mercedes-Benz',
  'Volkswagen', 'Ford', 'Mazda', 'Mitsubishi', 'Ssangyong', 'Volvo', 'International',
  'John Deere', 'Great Wall', 'Dodge', 'New Holland', 'Foton', 'Caterpillar', 'Hino', 'Otra',
]

// Horas sin técnico asignado para marcar una orden como urgente
export const HORAS_URGENCIA = 24
