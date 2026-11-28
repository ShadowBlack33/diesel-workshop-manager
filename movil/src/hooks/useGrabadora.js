import { useCallback, useEffect, useRef, useState } from 'react'

const FORMATOS = [
  { mime: 'audio/webm;codecs=opus', extension: 'webm' },
  { mime: 'audio/webm',             extension: 'webm' },
  { mime: 'audio/mp4',              extension: 'm4a'  },
  { mime: 'audio/ogg;codecs=opus',  extension: 'ogg'  },
]

function formatoSoportado() {
  if (typeof MediaRecorder === 'undefined') return null
  return FORMATOS.find(f => MediaRecorder.isTypeSupported?.(f.mime)) ?? { mime: '', extension: 'webm' }
}

/**
 * Sensor: MICRÓFONO.
 * Graba notas de voz para la bitácora (los técnicos dictan en vez de escribir).
 */
export function useGrabadora({ maxSegundos = 180 } = {}) {
  const [grabando, setGrabando] = useState(false)
  const [segundos, setSegundos] = useState(0)
  const [audio, setAudio]       = useState(null) // { blob, url, extension }
  const [error, setError]       = useState('')

  const grabadora = useRef(null)
  const trozos    = useRef([])
  const reloj     = useRef(null)
  const stream    = useRef(null)

  const limpiarReloj = () => { clearInterval(reloj.current); reloj.current = null }

  const detener = useCallback(() => {
    if (grabadora.current?.state === 'recording') grabadora.current.stop()
    limpiarReloj()
    setGrabando(false)
  }, [])

  const iniciar = useCallback(async () => {
    setError('')
    const formato = formatoSoportado()
    if (!formato || !navigator.mediaDevices?.getUserMedia) {
      setError('Este dispositivo no permite grabar audio')
      return
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setError('Debes permitir el acceso al micrófono')
      return
    }

    trozos.current = []
    const mr = new MediaRecorder(stream.current, formato.mime ? { mimeType: formato.mime } : undefined)
    mr.ondataavailable = (e) => { if (e.data.size > 0) trozos.current.push(e.data) }
    mr.onstop = () => {
      const tipo = (mr.mimeType || formato.mime || 'audio/webm').split(';')[0]
      const blob = new Blob(trozos.current, { type: tipo })
      setAudio({ blob, url: URL.createObjectURL(blob), extension: formato.extension })
      stream.current?.getTracks().forEach(t => t.stop())
      stream.current = null
    }

    mr.start()
    grabadora.current = mr
    setAudio(null)
    setSegundos(0)
    setGrabando(true)
    reloj.current = setInterval(() => setSegundos(s => s + 1), 1000)
  }, [])

  // Corta la grabación al llegar al máximo
  useEffect(() => {
    if (grabando && segundos >= maxSegundos) detener()
  }, [grabando, segundos, maxSegundos, detener])

  const descartar = useCallback(() => {
    if (audio?.url) URL.revokeObjectURL(audio.url)
    setAudio(null)
    setSegundos(0)
  }, [audio])

  // Libera el micrófono si se sale de la pantalla grabando
  useEffect(() => () => {
    limpiarReloj()
    stream.current?.getTracks().forEach(t => t.stop())
  }, [])

  return { grabando, segundos, audio, error, iniciar, detener, descartar }
}
