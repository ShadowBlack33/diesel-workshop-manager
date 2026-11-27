import { useEffect, useState } from 'react'
import {
  IonButton, IonContent, IonIcon, IonInput, IonPage, IonSegment, IonSegmentButton, IonLabel,
  IonSelect, IonSelectOption, IonSpinner, IonTextarea, useIonRouter,
} from '@ionic/react'
import { carSportOutline, cogOutline } from 'ionicons/icons'
import { api } from '../../helpers/api'
import { MARCAS_VEHICULO, ROLES, SERVICIOS } from '../../helpers/constantes'
import { useVibracion } from '../../hooks/useVibracion'
import { useAviso } from '../../hooks/useAviso'
import Cabecera from '../../components/shared/Cabecera'
import styles from './NuevoTrabajo.module.scss'

const VACIO = {
  placa: '', marcaObjeto: '', modeloObjeto: '', kilometraje: '',
  descripcionObj: '', referenciaPieza: '',
  clienteNombre: '', clienteTelefono: '', clienteEmail: '',
  descripcionProb: '', tecnicoId: '',
}

/** Registro de una nueva orden de trabajo (gerente y secretaria) */
export default function NuevoTrabajo() {
  const router = useIonRouter()
  const { exito, error: vibrarError } = useVibracion()
  const aviso = useAviso()

  const [tipo, setTipo]           = useState('vehiculo')
  const [datos, setDatos]         = useState(VACIO)
  const [servicios, setServicios] = useState([])
  const [usuarios, setUsuarios]   = useState([])
  const [error, setError]         = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => { api('/api/usuarios').then(setUsuarios).catch(() => {}) }, [])

  const campo = (nombre) => ({
    value: datos[nombre],
    onIonInput: e => setDatos(d => ({ ...d, [nombre]: e.detail.value ?? '' })),
  })

  function alternarServicio(clave) {
    setServicios(s => s.includes(clave) ? s.filter(x => x !== clave) : [...s, clave])
  }

  async function guardar(e) {
    e.preventDefault()
    setError('')
    if (!datos.clienteNombre.trim() || datos.clienteTelefono.trim().length < 7) {
      setError('El nombre del cliente y un teléfono válido son obligatorios')
      return
    }
    if (servicios.length === 0) {
      setError('Selecciona al menos un servicio')
      return
    }

    setGuardando(true)
    try {
      const esVehiculo = tipo === 'vehiculo'
      const trabajo = await api('/api/trabajos', {
        method: 'POST',
        body: {
          tipoObjeto:      tipo,
          clienteNombre:   datos.clienteNombre.trim(),
          clienteTelefono: datos.clienteTelefono.trim(),
          clienteEmail:    datos.clienteEmail.trim() || undefined,
          placa:           esVehiculo ? datos.placa.trim() || null : null,
          marcaObjeto:     datos.marcaObjeto.trim() || null,
          modeloObjeto:    esVehiculo ? datos.modeloObjeto.trim() || null : null,
          kilometraje:     esVehiculo && datos.kilometraje ? Number(datos.kilometraje) : null,
          descripcionObj:  !esVehiculo ? datos.descripcionObj.trim() || null : null,
          referenciaPieza: !esVehiculo ? datos.referenciaPieza.trim() || null : null,
          descripcionProb: datos.descripcionProb.trim() || null,
          tecnicoId:       datos.tecnicoId || undefined,
          servicios,
        },
      })
      exito()
      aviso.exito(`Orden #${trabajo.numero} creada`)
      setDatos(VACIO)
      setServicios([])
      router.push(`/trabajo/${trabajo.id}`, 'forward', 'replace')
    } catch (e) {
      vibrarError()
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <IonPage>
      <Cabecera titulo="Nueva orden" subtitulo="Ingreso de vehículo o pieza" />

      <IonContent className="ion-padding">
        <form onSubmit={guardar} className="hd-contenedor">
          <section className="hd-card">
            <p className="hd-titulo-seccion">¿Qué ingresa?</p>
            <IonSegment value={tipo} onIonChange={e => setTipo(e.detail.value)} className={styles.segmento}>
              <IonSegmentButton value="vehiculo">
                <IonIcon icon={carSportOutline} />
                <IonLabel>Vehículo</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="pieza">
                <IonIcon icon={cogOutline} />
                <IonLabel>Pieza / componente</IonLabel>
              </IonSegmentButton>
            </IonSegment>

            {tipo === 'vehiculo' ? (
              <div className={styles.grid}>
                <IonInput className={styles.input} fill="outline" label="Placa" labelPlacement="stacked"
                  placeholder="ABC 123" autocapitalize="characters" {...campo('placa')} />
                <IonSelect className={styles.input} fill="outline" label="Marca" labelPlacement="stacked"
                  interface="action-sheet" placeholder="Seleccionar" value={datos.marcaObjeto}
                  onIonChange={e => setDatos(d => ({ ...d, marcaObjeto: e.detail.value }))}>
                  {MARCAS_VEHICULO.map(m => <IonSelectOption key={m} value={m}>{m}</IonSelectOption>)}
                </IonSelect>
                <IonInput className={styles.input} fill="outline" label="Modelo" labelPlacement="stacked"
                  placeholder="Hilux 2.4 2019" {...campo('modeloObjeto')} />
                <IonInput className={styles.input} fill="outline" label="Kilometraje" labelPlacement="stacked"
                  type="number" inputmode="numeric" placeholder="85000" {...campo('kilometraje')} />
              </div>
            ) : (
              <div className={styles.grid}>
                <IonInput className={styles.input} fill="outline" label="Tipo de pieza" labelPlacement="stacked"
                  placeholder="Inyector, bomba…" {...campo('descripcionObj')} />
                <IonInput className={styles.input} fill="outline" label="Marca" labelPlacement="stacked"
                  placeholder="Bosch, Delphi, Denso" {...campo('marcaObjeto')} />
                <IonInput className={`${styles.input} ${styles.ancho}`} fill="outline" label="Referencia"
                  labelPlacement="stacked" placeholder="0 445 110 209" {...campo('referenciaPieza')} />
              </div>
            )}
          </section>

          <section className="hd-card">
            <p className="hd-titulo-seccion">Cliente</p>
            <div className={styles.grid}>
              <IonInput className={`${styles.input} ${styles.ancho}`} fill="outline" label="Nombre o empresa *"
                labelPlacement="stacked" placeholder="Ingenio Manuelita" {...campo('clienteNombre')} />
              <IonInput className={styles.input} fill="outline" label="Teléfono *" labelPlacement="stacked"
                type="tel" inputmode="tel" placeholder="300 000 0000" {...campo('clienteTelefono')} />
              <IonInput className={styles.input} fill="outline" label="Email" labelPlacement="stacked"
                type="email" inputmode="email" placeholder="opcional" {...campo('clienteEmail')} />
            </div>
          </section>

          <section className="hd-card">
            <p className="hd-titulo-seccion">
              <span>Servicios *</span>
              <span>{servicios.length} seleccionados</span>
            </p>
            <div className={styles.chips}>
              {Object.entries(SERVICIOS).map(([clave, nombre]) => (
                <button
                  type="button"
                  key={clave}
                  onClick={() => alternarServicio(clave)}
                  className={`${styles.chip} ${servicios.includes(clave) ? styles.chipActivo : ''}`}>
                  {nombre}
                </button>
              ))}
            </div>
          </section>

          <section className="hd-card">
            <p className="hd-titulo-seccion">Problema y asignación</p>
            <IonTextarea className={styles.input} fill="outline" label="Descripción del problema"
              labelPlacement="stacked" autoGrow rows={3}
              placeholder="Síntomas, lo que reporta el cliente…"
              value={datos.descripcionProb}
              onIonInput={e => setDatos(d => ({ ...d, descripcionProb: e.detail.value ?? '' }))} />
            <IonSelect className={styles.input} fill="outline" label="Técnico (opcional)" labelPlacement="stacked"
              interface="action-sheet" placeholder="Asignar después" value={datos.tecnicoId}
              onIonChange={e => setDatos(d => ({ ...d, tecnicoId: e.detail.value }))}>
              <IonSelectOption value="">Asignar después</IonSelectOption>
              {usuarios.map(u => (
                <IonSelectOption key={u.id} value={u.id}>{u.nombre} · {ROLES[u.rol]}</IonSelectOption>
              ))}
            </IonSelect>
          </section>

          {error && <p className={styles.error}>{error}</p>}

          <IonButton type="submit" expand="block" disabled={guardando} className={styles.guardar}>
            {guardando ? <IonSpinner name="dots" /> : 'Crear orden'}
          </IonButton>
          <div style={{ height: 24 }} />
        </form>
      </IonContent>
    </IonPage>
  )
}
