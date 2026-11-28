import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { api, configurarApi, urlPorDefecto } from '../helpers/api'
import { CLAVES, guardar, leer, limpiarSesion } from '../helpers/almacenamiento'
import { ROLES_ADMIN } from '../helpers/constantes'

export const AuthContext = createContext(null)

/**
 * Sesión del usuario. El token y los datos del usuario se guardan en la
 * memoria del dispositivo, así no hay que iniciar sesión cada vez que se abre la app.
 */
export function AuthProvider({ children }) {
  const [usuario, setUsuario]   = useState(null)
  const [cargando, setCargando] = useState(true)
  const [servidor, setServidor] = useState(urlPorDefecto())

  const cerrarSesion = useCallback(async () => {
    configurarApi({ tokenSesion: null })
    await limpiarSesion()
    setUsuario(null)
  }, [])

  // Restaurar sesión guardada al abrir la app
  useEffect(() => {
    (async () => {
      const servidorGuardado = await leer(CLAVES.servidor)
      if (servidorGuardado) {
        configurarApi({ url: servidorGuardado })
        setServidor(servidorGuardado)
      }
      const sesion = await leer(CLAVES.sesion)
      if (sesion?.token && sesion?.usuario) {
        configurarApi({ tokenSesion: sesion.token })
        setUsuario(sesion.usuario)
      }
      setCargando(false)
    })()
  }, [])

  // Si el backend responde 401 con un token guardado, la sesión expiró
  useEffect(() => {
    configurarApi({ onSesionExpirada: () => { cerrarSesion() } })
  }, [cerrarSesion])

  const iniciarSesion = useCallback(async (email, password) => {
    const { token, usuario: datos } = await api('/api/mobile/login', {
      method: 'POST',
      body:   { email: email.trim().toLowerCase(), password },
    })
    configurarApi({ tokenSesion: token })
    await guardar(CLAVES.sesion, { token, usuario: datos })
    setUsuario(datos)
    return datos
  }, [])

  const cambiarServidor = useCallback(async (url) => {
    const limpio = (url || urlPorDefecto()).trim().replace(/\/$/, '')
    configurarApi({ url: limpio })
    await guardar(CLAVES.servidor, limpio)
    setServidor(limpio)
  }, [])

  const valor = useMemo(() => ({
    usuario,
    cargando,
    servidor,
    esAdmin:   !!usuario && ROLES_ADMIN.includes(usuario.rol),
    esGerente: usuario?.rol === 'gerente',
    esTecnico: usuario?.rol === 'tecnico',
    iniciarSesion,
    cerrarSesion,
    cambiarServidor,
  }), [usuario, cargando, servidor, iniciarSesion, cerrarSesion, cambiarServidor])

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
