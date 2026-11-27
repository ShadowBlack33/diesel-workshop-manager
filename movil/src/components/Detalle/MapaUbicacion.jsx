import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import styles from './MapaUbicacion.module.scss'

/** Mapa (OpenStreetMap) con el punto donde se registró la nota en campo */
export default function MapaUbicacion({ latitud, longitud, etiqueta, alto = 150 }) {
  const centro = [latitud, longitud]
  const googleMaps = `https://www.google.com/maps/search/?api=1&query=${latitud},${longitud}`

  return (
    <div className={styles.mapa}>
      <MapContainer
        center={centro}
        zoom={15}
        style={{ height: alto }}
        scrollWheelZoom={false}
        attributionControl={false}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <CircleMarker
          center={centro}
          radius={9}
          pathOptions={{ color: '#0F1117', weight: 2, fillColor: '#D4AF37', fillOpacity: 1 }}>
          {etiqueta && <Popup>{etiqueta}</Popup>}
        </CircleMarker>
      </MapContainer>
      <a href={googleMaps} target="_blank" rel="noreferrer" className={styles.enlace}>
        {latitud.toFixed(5)}, {longitud.toFixed(5)} · Abrir en Google Maps
      </a>
    </div>
  )
}
