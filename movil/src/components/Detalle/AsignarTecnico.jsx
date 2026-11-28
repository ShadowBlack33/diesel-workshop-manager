import { useEffect, useState } from 'react'
import { IonSelect, IonSelectOption } from '@ionic/react'
import { api } from '../../helpers/api'
import { ROLES } from '../../helpers/constantes'
import { useAviso } from '../../hooks/useAviso'
import { useVibracion } from '../../hooks/useVibracion'

/** Selector para asignar el técnico responsable (gerente y secretaria) */
export default function AsignarTecnico({ trabajoId, tecnicoActual, alCambiar }) {
  const [usuarios, setUsuarios] = useState([])
  const [valor, setValor]       = useState(tecnicoActual?.id ?? '')
  const aviso = useAviso()
  const { exito } = useVibracion()

  useEffect(() => { setValor(tecnicoActual?.id ?? '') }, [tecnicoActual?.id])

  useEffect(() => {
    api('/api/usuarios').then(setUsuarios).catch(() => setUsuarios([]))
  }, [])

  async function asignar(nuevoId) {
    const anterior = valor
    setValor(nuevoId)
    try {
      const actualizado = await api(`/api/trabajos/${trabajoId}`, {
        method: 'PATCH',
        body:   { tecnicoId: nuevoId || null },
      })
      exito()
      alCambiar?.(actualizado)
      aviso.exito(nuevoId ? `Asignado a ${actualizado.tecnico?.nombre}` : 'Técnico quitado')
    } catch (e) {
      setValor(anterior)
      aviso.error(e.message)
    }
  }

  return (
    <IonSelect
      aria-label="Técnico asignado"
      interface="action-sheet"
      placeholder="Sin asignar"
      cancelText="Cancelar"
      value={valor}
      selectedText={valor ? (usuarios.find(u => u.id === valor)?.nombre ?? tecnicoActual?.nombre) : undefined}
      onIonChange={e => { if (e.detail.value !== valor) asignar(e.detail.value) }}
      style={{ maxWidth: '62%', color: 'var(--hd-dorado)' }}>
      <IonSelectOption value="">Sin asignar</IonSelectOption>
      {usuarios.map(u => (
        <IonSelectOption key={u.id} value={u.id}>
          {u.nombre} · {ROLES[u.rol]}
        </IonSelectOption>
      ))}
    </IonSelect>
  )
}
