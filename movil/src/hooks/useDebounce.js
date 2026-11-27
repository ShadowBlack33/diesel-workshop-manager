import { useEffect, useState } from 'react'

/** Espera a que el usuario deje de escribir antes de buscar */
export function useDebounce(valor, ms = 400) {
  const [retrasado, setRetrasado] = useState(valor)
  useEffect(() => {
    const t = setTimeout(() => setRetrasado(valor), ms)
    return () => clearTimeout(t)
  }, [valor, ms])
  return retrasado
}
