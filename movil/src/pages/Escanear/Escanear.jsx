import { useCallback, useEffect, useRef, useState } from 'react'
import {
  IonButton, IonContent, IonIcon, IonInput, IonPage, IonSpinner,
  useIonRouter, useIonViewDidEnter, useIonViewWillLeave,
} from '@ionic/react'
import { imageOutline, searchOutline, refreshOutline, timeOutline } from 'ionicons/icons'
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import { api } from '../../helpers/api'
import { interpretarQr } from '../../helpers/qr'
import { CLAVES, guardar, leer } from '../../helpers/almacenamiento'
import { useVibracion } from '../../hooks/useVibracion'
import Cabecera from '../../components/shared/Cabecera'
import styles from './Escanear.module.scss'

const ID_LECTOR = 'lector-qr'

/**
 * Sensor: CÁMARA como lector de códigos QR.
 * Cada orden tiene su etiqueta QR pegada en el vehículo o la pieza.
 */
export default function Escanear() {
  const router = useIonRouter()
  const { exito, error: vibrarError } = useVibracion()
  const lector = useRef(null)
  const procesando = useRef(false)

  const [estado, setEstado]     = useState('inactivo') // inactivo | iniciando | escaneando | error
  const [mensaje, setMensaje]   = useState('')
  const [numero, setNumero]     = useState('')
  const [buscando, setBuscando] = useState(false)
  const [ultimo, setUltimo]     = useState(null)

  useEffect(() => { leer(CLAVES.ultimoEscaneo).then(setUltimo) }, [])

  const detener = useCallback(async () => {
    const l = lector.current
    lector.current = null
    if (l) {
      try { if (l.isScanning) await l.stop() } catch { /* ya estaba detenido */ }
      try { l.clear() } catch { /* nada que limpiar */ }
    }
    setEstado(e => (e === 'error' ? e : 'inactivo'))
  }, [])

  const abrirOrden = useCallback(async (texto) => {
    if (procesando.current) return
    procesando.current = true
    setMensaje('')
    try {
      const datos = interpretarQr(texto)
      if (!datos) throw new Error('Ese código no es una etiqueta de HD Taller')

      let trabajo
      if (datos.id) {
        trabajo = await api(`/api/trabajos/${datos.id}`)
      } else {
        const res = await api('/api/trabajos', { query: { numero: datos.numero, limite: 1 } })
        trabajo = res.trabajos[0]
        if (!trabajo) throw new Error(`No existe la orden #${datos.numero}`)
      }

      exito()
      const recuerdo = { id: trabajo.id, numero: trabajo.numero, cliente: trabajo.cliente?.nombre, en: Date.now() }
      await guardar(CLAVES.ultimoEscaneo, recuerdo)
      setUltimo(recuerdo)
      await detener()
      router.push(`/trabajo/${trabajo.id}`)
    } catch (e) {
      vibrarError()
      setMensaje(e.status === 404 ? 'Esa orden no existe o fue eliminada' : e.message)
    } finally {
      setTimeout(() => { procesando.current = false }, 1200)
    }
  }, [detener, exito, vibrarError, router])

  const iniciar = useCallback(async () => {
    if (lector.current) return
    setMensaje('')
    setEstado('iniciando')
    try {
      const l = new Html5Qrcode(ID_LECTOR, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      })
      lector.current = l
      await l.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: (w, h) => { const lado = Math.floor(Math.min(w, h) * 0.7); return { width: lado, height: lado } } },
        (texto) => abrirOrden(texto),
        () => { /* aún no detecta ningún código */ },
      )
      setEstado('escaneando')
    } catch (e) {
      lector.current = null
      setEstado('error')
      const txt = String(e?.message ?? e)
      setMensaje(/permission|notallowed|denied/i.test(txt)
        ? 'Debes permitir el acceso a la cámara para escanear.'
        : 'No se encontró una cámara disponible. Sube una foto del QR o escribe el número de orden.')
    }
  }, [abrirOrden])

  useIonViewDidEnter(() => { iniciar() })
  useIonViewWillLeave(() => { detener() })
  useEffect(() => () => { detener() }, [detener])

  async function desdeImagen(e) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    await detener()
    try {
      const l = new Html5Qrcode(ID_LECTOR, { verbose: false })
      const texto = await l.scanFile(archivo, false)
      l.clear()
      abrirOrden(texto)
    } catch {
      vibrarError()
      setMensaje('No se encontró un código QR en esa imagen')
    }
  }

  async function buscarNumero(e) {
    e.preventDefault()
    if (!numero) return
    setBuscando(true)
    await abrirOrden(numero)
    setBuscando(false)
  }

  return (
    <IonPage>
      <Cabecera titulo="Escanear QR" subtitulo="Apunta a la etiqueta de la orden" />

      <IonContent className="ion-padding">
        <div className="hd-contenedor">
          <div className={styles.visor}>
            <div id={ID_LECTOR} className={styles.lector} />
            {estado !== 'escaneando' && (
              <div className={styles.superpuesto}>
                {estado === 'iniciando' ? <IonSpinner name="crescent" /> : (
                  <IonButton onClick={iniciar}>
                    <IonIcon slot="start" icon={refreshOutline} />
                    Activar cámara
                  </IonButton>
                )}
              </div>
            )}
          </div>

          {mensaje && <p className={styles.mensaje}>{mensaje}</p>}

          <div className="hd-card">
            <p className="hd-titulo-seccion">¿Sin cámara?</p>
            <label className={styles.subir}>
              <IonIcon icon={imageOutline} />
              <span>Subir foto del código QR</span>
              <input type="file" accept="image/*" onChange={desdeImagen} hidden />
            </label>

            <form onSubmit={buscarNumero} className={styles.manual}>
              <IonInput
                aria-label="Número de orden"
                placeholder="Número de orden, ej: 12"
                inputmode="numeric"
                fill="outline"
                value={numero}
                onIonInput={e => setNumero((e.detail.value ?? '').replace(/\D/g, ''))}
              />
              <IonButton type="submit" disabled={!numero || buscando}>
                {buscando ? <IonSpinner name="dots" /> : <IonIcon icon={searchOutline} />}
              </IonButton>
            </form>
          </div>

          {ultimo && (
            <button className={styles.ultimo} onClick={() => router.push(`/trabajo/${ultimo.id}`)}>
              <IonIcon icon={timeOutline} />
              <span>Último escaneado: <b>Orden #{ultimo.numero}</b> {ultimo.cliente && `· ${ultimo.cliente}`}</span>
            </button>
          )}
        </div>
      </IonContent>
    </IonPage>
  )
}
