import { useCallback, useEffect, useState } from 'react'
import {
  IonContent, IonInfiniteScroll, IonInfiniteScrollContent, IonPage, IonRefresher,
  IonRefresherContent, IonSearchbar, IonSelect, IonSelectOption, IonSpinner, useIonRouter,
} from '@ionic/react'
import { api } from '../../helpers/api'
import { ESTADOS } from '../../helpers/constantes'
import { useDebounce } from '../../hooks/useDebounce'
import { useTiempoReal } from '../../hooks/useTiempoReal'
import Cabecera from '../../components/shared/Cabecera'
import TarjetaTrabajo from '../../components/Tablero/TarjetaTrabajo'
import styles from './Historial.module.scss'

const POR_PAGINA = 20

/** Historial completo con búsqueda y filtros (gerente y secretaria) */
export default function Historial() {
  const router = useIonRouter()
  const [busqueda, setBusqueda]   = useState('')
  const [estado, setEstado]       = useState('')
  const [tecnicoId, setTecnicoId] = useState('')
  const [usuarios, setUsuarios]   = useState([])

  const [trabajos, setTrabajos] = useState([])
  const [total, setTotal]       = useState(0)
  const [pagina, setPagina]     = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError]       = useState('')

  const q = useDebounce(busqueda, 400)

  useEffect(() => { api('/api/usuarios').then(setUsuarios).catch(() => {}) }, [])

  const cargar = useCallback(async (numPagina = 1) => {
    if (numPagina === 1) setCargando(true)
    try {
      const datos = await api('/api/trabajos', {
        query: { q, estado, tecnicoId, pagina: numPagina, limite: POR_PAGINA },
      })
      setTrabajos(prev => numPagina === 1 ? datos.trabajos : [...prev, ...datos.trabajos])
      setTotal(datos.total)
      setPagina(numPagina)
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [q, estado, tecnicoId])

  useEffect(() => { cargar(1) }, [cargar])

  useTiempoReal((evento) => { if (evento.startsWith('trabajo_')) cargar(1) })

  async function masResultados(e) {
    await cargar(pagina + 1)
    e.target.complete()
  }

  async function refrescar(e) {
    await cargar(1)
    e.detail.complete()
  }

  return (
    <IonPage>
      <Cabecera titulo="Historial" subtitulo={`${total} órdenes encontradas`} />

      <IonContent className="ion-padding">
        <IonRefresher slot="fixed" onIonRefresh={refrescar}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="hd-contenedor" style={{ maxWidth: 1080 }}>
          <IonSearchbar
            placeholder="Cliente, placa o referencia"
            value={busqueda}
            onIonInput={e => setBusqueda(e.detail.value ?? '')}
            className={styles.buscador}
          />

          <div className={styles.filtros}>
            <IonSelect
              aria-label="Estado"
              interface="popover"
              value={estado}
              onIonChange={e => setEstado(e.detail.value)}
              className={styles.filtro}>
              <IonSelectOption value="">Todos los estados</IonSelectOption>
              {Object.entries(ESTADOS).map(([k, v]) => (
                <IonSelectOption key={k} value={k}>{v.label}</IonSelectOption>
              ))}
            </IonSelect>
            <IonSelect
              aria-label="Técnico"
              interface="popover"
              value={tecnicoId}
              onIonChange={e => setTecnicoId(e.detail.value)}
              className={styles.filtro}>
              <IonSelectOption value="">Todos los técnicos</IonSelectOption>
              {usuarios.map(u => <IonSelectOption key={u.id} value={u.id}>{u.nombre}</IonSelectOption>)}
            </IonSelect>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          {cargando && trabajos.length === 0 ? (
            <div className="hd-vacio"><IonSpinner name="crescent" /></div>
          ) : trabajos.length === 0 ? (
            <div className="hd-vacio">No hay órdenes con esos filtros.</div>
          ) : (
            <div className={styles.grilla}>
              {trabajos.map((t, i) => (
                <TarjetaTrabajo key={t.id} trabajo={t} indice={i} alTocar={() => router.push(`/trabajo/${t.id}`)} />
              ))}
            </div>
          )}

          <IonInfiniteScroll disabled={trabajos.length >= total} onIonInfinite={masResultados}>
            <IonInfiniteScrollContent loadingText="Cargando más órdenes…" />
          </IonInfiniteScroll>
        </div>
      </IonContent>
    </IonPage>
  )
}
