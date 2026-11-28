import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title:       'HD Taller · Herramientas Diesel',
  description: 'Sistema de gestión de trabajos del taller',
  manifest:    '/manifest.json',
  icons:       { icon: '/icono.svg', apple: '/icono.svg' },
}

export const viewport: Viewport = {
  themeColor:   '#0F1117',
  width:        'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
