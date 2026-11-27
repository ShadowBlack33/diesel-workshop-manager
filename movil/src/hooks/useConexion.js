import { useContext } from 'react'
import { ConexionContext } from '../context/ConexionContext'

/** Estado de la red del dispositivo: { conectado, tipo } */
export function useConexion() {
  return useContext(ConexionContext)
}
