import { createRoot } from 'react-dom/client'
import { defineCustomElements } from '@ionic/pwa-elements/loader'
import App from './App'

// Habilita la cámara en el navegador (PC) para @capacitor/camera
defineCustomElements(window)

createRoot(document.getElementById('root')).render(<App />)
