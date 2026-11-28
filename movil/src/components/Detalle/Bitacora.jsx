import { useState } from 'react'
import {
  IonButton, IonIcon, IonSelect, IonSelectOption, IonSpinner, IonTextarea, IonToggle, useIonAlert,
} from '@ionic/react'
import { micOutline, stopCircleOutline, closeCircleOutline, locationOutline, sendOutline } from 'ionicons/icons'
import { api, subirArchivo } from '../../helpers/api'
import { ETAPAS } from '../../helpers/constantes'
import { useGrabadora } from '../../hooks/useGrabadora'
import { useUbicacion } from '../../hooks/useUbicacion'
import { useVibracion } from '../../hooks/useVibracion'
import { useAviso } from '../../hooks/useAviso'
import NotaBitacora from './NotaBitacora'
import styles from './Bitacora.module.scss'

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/**
 * Bitácora de la orden.
 * Sensores: MICRÓFONO (notas de voz) y GPS (ubicación del servicio en campo).
 */
export default function Bitacora({ trabajoId, notas = [], usuario, alCambiar }) {
  const [texto, setTexto]               = useState('')
  const [etapa, setEtapa]               = useState('diagnostico')
  const [conUbicacion, setConUbicacion] = useState(false)
  const [guardando, setGuardando]       = useState(false)

  const grabadora = useGrabadora()
  const ubicacion = useUbicacion()
  const { exito, impacto, toque } = useVibracion()
  const aviso = useAviso()
  const [alerta] = useIonAlert()

  const puedeEditar = (nota) => usuario.rol !== 'tecnico' || nota.usuario?.id === usuario.id
  const hayContenido = texto.trim() || grabadora.audio

  async function alternarGrabacion() {
    if (grabadora.grabando) {
      grabadora.detener()
      toque()
    } else {
      impacto()
      await grabadora.iniciar()
    }
  }

  async function guardar() {
    if (!hayContenido || guardando) return
    setGuardando(true)
    try {
      let coordenadas = null
      if (conUbicacion) {
        coordenadas = await ubicacion.obtener()
        if (!coordenadas) aviso.info('Se guardará sin ubicación')
      }

      let audioUrl
      if (grabadora.audio) {
        audioUrl = await subirArchivo({
          trabajoId,
          momento:   'proceso',
          blob:      grabadora.audio.blob,
          extension: grabadora.audio.extension,
          esAudio:   true,
        })
      }

      await api('/api/bitacora', {
        method: 'POST',
        body: {
          trabajoId,
          etapa,
          notaTexto: texto.trim() || undefined,
          audioUrl,
          ...(coordenadas ? { latitud: coordenadas.latitud, longitud: coordenadas.longitud } : {}),
        },
      })

      exito()
      setTexto('')
      grabadora.descartar()
      aviso.exito('Nota guardada')
      alCambiar?.()
    } catch (e) {
      aviso.error(e.message)
    } finally {
      setGuardando(false)
    }
  }

  function editar(nota) {
    alerta({
      header:  'Editar nota',
      inputs:  [{ name: 'texto', type: 'textarea', value: nota.notaTexto ?? '', attributes: { rows: 5 } }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: async ({ texto: nuevo }) => {
            try {
              await api(`/api/bitacora/${nota.id}`, { method: 'PATCH', body: { notaTexto: nuevo } })
              toque()
              alCambiar?.()
            } catch (e) {
              aviso.error(e.message)
            }
          },
        },
      ],
    })
  }

  function eliminar(nota) {
    alerta({
      header:  'Eliminar nota',
      message: 'Esta nota se borrará de la bitácora.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar', role: 'destructive',
          handler: async () => {
            try {
              await api(`/api/bitacora/${nota.id}`, { method: 'DELETE' })
              toque()
              alCambiar?.()
            } catch (e) {
              aviso.error(e.message)
            }
          },
        },
      ],
    })
  }

  return (
    <section className="hd-card">
      <p className="hd-titulo-seccion">
        <span>Bitácora</span>
        <span>{notas.length}</span>
      </p>

      {notas.length === 0 && <p className="hd-vacio">Aún no hay notas en esta orden.</p>}
      {notas.map(n => (
        <NotaBitacora
          key={n.id}
          nota={n}
          puedeEditar={puedeEditar(n)}
          alEditar={editar}
          alEliminar={eliminar}
        />
      ))}

      <div className={styles.formulario}>
        <div className={styles.encabezado}>
          <span>Nueva nota</span>
          <IonSelect
            aria-label="Etapa"
            interface="popover"
            value={etapa}
            onIonChange={e => setEtapa(e.detail.value)}
            className={styles.etapa}>
            {Object.entries(ETAPAS).map(([k, v]) => (
              <IonSelectOption key={k} value={k}>{v}</IonSelectOption>
            ))}
          </IonSelect>
        </div>

        <IonTextarea
          aria-label="Texto de la nota"
          placeholder="¿Qué se encontró o qué se hizo en esta etapa?"
          autoGrow
          rows={3}
          value={texto}
          onIonInput={e => setTexto(e.detail.value ?? '')}
          className={styles.texto}
        />

        {grabadora.grabando && (
          <div className={styles.grabando}>
            <span className={styles.puntoRojo} />
            Grabando… {mmss(grabadora.segundos)}
          </div>
        )}

        {grabadora.audio && !grabadora.grabando && (
          <div className={styles.previa}>
            <audio controls src={grabadora.audio.url} />
            <button type="button" onClick={grabadora.descartar} aria-label="Descartar audio">
              <IonIcon icon={closeCircleOutline} />
            </button>
          </div>
        )}

        {(grabadora.error || ubicacion.error) && (
          <p className={styles.error}>{grabadora.error || ubicacion.error}</p>
        )}

        <IonToggle
          checked={conUbicacion}
          onIonChange={e => setConUbicacion(e.detail.checked)}
          labelPlacement="end"
          justify="start"
          className={styles.toggle}>
          <span className={styles.toggleTexto}>
            <IonIcon icon={locationOutline} /> Adjuntar ubicación GPS (servicio en campo)
          </span>
        </IonToggle>

        <div className={styles.botones}>
          <IonButton
            fill="outline"
            color={grabadora.grabando ? 'danger' : 'medium'}
            onClick={alternarGrabacion}
            disabled={guardando}>
            <IonIcon slot="start" icon={grabadora.grabando ? stopCircleOutline : micOutline} />
            {grabadora.grabando ? 'Detener' : grabadora.audio ? 'Regrabar' : 'Nota de voz'}
          </IonButton>
          <IonButton onClick={guardar} disabled={!hayContenido || guardando || grabadora.grabando}>
            {guardando ? <IonSpinner name="dots" /> : (
              <>
                <IonIcon slot="start" icon={sendOutline} />
                Guardar
              </>
            )}
          </IonButton>
        </div>
      </div>
    </section>
  )
}
