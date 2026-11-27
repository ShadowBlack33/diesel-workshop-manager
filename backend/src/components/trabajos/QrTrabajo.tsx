'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

interface Props {
  trabajoId: string
  numero:    number
  titulo:    string
  cliente:   string
}

/** Código QR de la orden. Se imprime y se pega en el vehículo o la pieza */
export default function QrTrabajo({ trabajoId, numero, titulo, cliente }: Props) {
  const [qr, setQr] = useState('')

  useEffect(() => {
    QRCode.toDataURL(`HDTALLER:${trabajoId}`, { margin: 1, width: 320 })
      .then(setQr)
      .catch(() => setQr(''))
  }, [trabajoId])

  function imprimir() {
    const w = window.open('', '_blank', 'width=420,height=560')
    if (!w) return
    w.document.write(`
      <html><head><title>Orden #${numero}</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 16px; }
        .marca { font-weight: bold; font-size: 18px; letter-spacing: 1px; }
        .num { font-size: 28px; font-weight: bold; margin: 6px 0; }
        img { width: 240px; height: 240px; }
        p { margin: 4px 0; font-size: 14px; }
      </style></head>
      <body>
        <div class="marca">HERRAMIENTAS DIESEL</div>
        <div class="num">Orden #${numero}</div>
        <img src="${qr}" />
        <p><b>${titulo}</b></p>
        <p>${cliente}</p>
        <script>window.onload = () => { window.print(); }</script>
      </body></html>`)
    w.document.close()
  }

  if (!qr) return null

  return (
    <div className="card p-4 mb-4 flex items-center gap-4">
      <img src={qr} alt={`QR orden ${numero}`} className="w-24 h-24 rounded bg-white p-1" />
      <div className="flex-1">
        <p className="section-title" style={{ borderBottom: 'none', marginBottom: 4, paddingBottom: 0 }}>
          Etiqueta QR
        </p>
        <p className="text-sm text-zinc-400 mb-3">
          Pégala en el vehículo o la pieza. Desde la app se escanea y abre esta orden.
        </p>
        <button onClick={imprimir} className="btn-secondary text-xs">Imprimir etiqueta</button>
      </div>
    </div>
  )
}
