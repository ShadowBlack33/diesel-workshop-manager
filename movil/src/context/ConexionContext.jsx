import { createContext, useEffect, useState } from 'react'
import { Network } from '@capacitor/network'

export const ConexionContext = createContext({ conectado: true, tipo: 'unknown' })

/** Sensor de red: sabe si el dispositivo tiene internet y de qué tipo (wifi / datos) */
export function ConexionProvider({ children }) {
  const [estado, setEstado] = useState({ conectado: true, tipo: 'unknown' })

  useEffect(() => {
    let listener
    Network.getStatus()
      .then(s => setEstado({ conectado: s.connected, tipo: s.connectionType }))
      .catch(() => {})

    Network.addListener('networkStatusChange', s => {
      setEstado({ conectado: s.connected, tipo: s.connectionType })
    }).then(l => { listener = l })

    return () => { listener?.remove() }
  }, [])

  return <ConexionContext.Provider value={estado}>{children}</ConexionContext.Provider>
}
