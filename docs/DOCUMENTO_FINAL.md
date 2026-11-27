# Documento final · HD Taller

**Proyecto:** Sistema móvil de gestión de órdenes de trabajo para Herramientas Diesel S.A.S
**Integrantes:** José David Mesa, Carlos Orozco
**Curso:** Desarrollo de aplicaciones móviles · UAO

---

## 1. Problema

Herramientas Diesel S.A.S es un taller de Cali con más de 30 años de experiencia en inyección diesel (Common Rail, bombas, inyectores, turbos, rectificadora de motores). Atiende concesionarios, transporte de carga y escolar, e ingenios azucareros del Valle del Cauca.

El seguimiento de los trabajos se hacía en papel y de palabra: no había un registro claro del estado de cada vehículo o pieza, quién lo estaba atendiendo, en qué condición llegó ni qué se le hizo. Cuando un cliente preguntaba por su trabajo, había que buscar al técnico en el taller.

## 2. Solución

Una app móvil para los técnicos, la secretaria y los gerentes, conectada a un backend propio, donde cada orden de trabajo tiene:

- Estado tipo **semáforo**: Pendiente → En proceso → Listo → Entregado.
- Datos del cliente y del vehículo (placa, marca, modelo, kilometraje) o de la pieza (tipo, marca, referencia).
- Uno o varios **servicios** del catálogo del taller.
- **Técnico asignado.**
- **Fotos** por etapa: cómo entró, durante el proceso y cómo salió.
- **Bitácora** con notas escritas, **notas de voz** y **ubicación GPS** para servicios en campo.
- **Etiqueta QR** que se pega en el vehículo o la pieza para abrir la orden escaneándola.

## 3. Alcance

### Roles y permisos

| Acción | Técnico | Secretaria | Gerente |
|---|:-:|:-:|:-:|
| Ver tablero y detalle de órdenes | ✓ | ✓ | ✓ |
| Escanear QR | ✓ | ✓ | ✓ |
| Cambiar estado | ✓ | ✓ | ✓ |
| Subir y eliminar fotos | ✓ | ✓ | ✓ |
| Notas de bitácora (texto, voz, GPS) | ✓ | ✓ | ✓ |
| Editar / eliminar notas propias | ✓ | ✓ | ✓ |
| Editar / eliminar notas de otros | | ✓ | ✓ |
| Crear órdenes | | ✓ | ✓ |
| Asignar técnico | | ✓ | ✓ |
| Historial con búsqueda y filtros | | ✓ | ✓ |
| Eliminar órdenes | | | ✓ |
| Registrar, activar y desactivar usuarios | | | ✓ |

Los permisos se validan en dos lugares: en la app (las rutas de `AdminRoutes` exigen el rol) y en el backend (cada endpoint revisa el rol del token).

### Pantallas

| Pantalla | Descripción |
|---|---|
| Login | Inicio de sesión real contra la base de datos. Usuarios de prueba para la evaluación. Permite cambiar la URL del servidor. |
| Tablero | Semáforo con el conteo de órdenes por estado. Filtro "Asignadas a mí". Las órdenes pendientes sin técnico por más de 24 h se marcan urgentes. |
| Detalle de orden | Estado, cliente (llamar con un toque), información, técnico, problema, fotos, bitácora, etiqueta QR. |
| Escanear QR | Lector con la cámara. Alternativas: subir foto del QR o escribir el número de orden. Recuerda el último escaneo. |
| Nueva orden | Formulario para vehículo o pieza, cliente, servicios y técnico. |
| Historial | Todas las órdenes con búsqueda (cliente, placa, referencia), filtros por estado y técnico, y carga por páginas. |
| Usuarios | Registro de usuarios nuevos y activación / desactivación. |
| Mi perfil | Datos del usuario, estado de cada sensor con botón para probarlo, y cierre de sesión. |

### Fuera de alcance

Facturación, cotizaciones, inventario de repuestos y notificaciones push con la app cerrada.

## 4. Uso de los temas del curso

| Tema | Dónde se usa |
|---|---|
| **React** | Toda la app: componentes funcionales, hooks, Context API, rutas con React Router 6. |
| **Ionic** | Componentes nativos (IonPage, IonMenu, IonRefresher, IonInfiniteScroll, IonFab, IonModal, IonSegment, alertas y toasts), navegación con IonReactRouter. |
| **Sensores** | Cámara (fotos y lector QR), micrófono (notas de voz), GPS (ubicación en campo), vibración (confirmaciones), red (aviso sin conexión). |
| **Memoria** | Capacitor Preferences: sesión, URL del servidor, caché del tablero y de cada orden para verlas sin internet, último QR escaneado. |
| **Base de datos** | PostgreSQL en Supabase, administrada con Prisma ORM. 6 tablas relacionadas. |
| **Tiempo real** | Supabase Realtime (Broadcast): cuando alguien cambia una orden, el tablero, el historial y el detalle se actualizan en todos los dispositivos. Al técnico le llega un aviso con vibración cuando le asignan una orden. |
| **Mapas** | Leaflet + OpenStreetMap para mostrar dónde se registró una nota en campo. |
| **Backend** | API REST propia en Next.js con autenticación por token JWT. |
| **Login y registro** | Login real con contraseñas encriptadas (bcrypt). El gerente registra a los usuarios nuevos. |

### Sensores en detalle

| Sensor | Plugin | Uso real en el taller |
|---|---|---|
| Cámara | `@capacitor/camera` | Evidencia fotográfica de cómo llega y sale cada vehículo o pieza. |
| Cámara (QR) | `html5-qrcode` | Abrir la orden escaneando la etiqueta pegada en el vehículo o la pieza. |
| Micrófono | `MediaRecorder` | Los técnicos dictan la bitácora en vez de escribir con las manos sucias. |
| GPS | `@capacitor/geolocation` | Registrar dónde se hizo un servicio en campo (ingenios, plantas eléctricas). |
| Vibración | `@capacitor/haptics` | Confirmar cambios de estado, escaneos y avisos de asignación. |
| Red | `@capacitor/network` | Avisar cuando no hay internet y mostrar lo último guardado. |

## 5. Arquitectura

```
┌──────────────────────┐        ┌──────────────────────┐
│  App móvil (Ionic)   │  REST  │  Backend Next.js     │
│  React + Capacitor   │ ─────► │  API + Prisma        │──► PostgreSQL (Supabase)
│  Android / Web       │ ◄───── │  JWT / NextAuth      │──► Cloudflare R2 (fotos, audios)
└─────────┬────────────┘        └──────────┬───────────┘
          │      Supabase Realtime         │
          └──────── (avisos) ◄─────────────┘
```

- La app nunca habla directo con la base de datos: todo pasa por la API, que valida el token y el rol.
- Las fotos y audios se suben **directo** a Cloudflare R2 con una URL firmada que entrega la API (no pasan por el servidor).
- Después de cada cambio, la API envía un aviso por Supabase Realtime; las apps abiertas vuelven a pedir los datos.

### Modelo de datos

`Usuario`, `Cliente`, `Trabajo`, `ServicioTrabajo`, `Bitacora` (con latitud y longitud), `Foto`.

## 6. Tecnologías

| Capa | Tecnología |
|---|---|
| App móvil | Ionic React 9, React 19, Capacitor 8, Vite, Sass (CSS Modules) |
| Navegación | @ionic/react-router + React Router 6 |
| Sensores | Capacitor Camera, Geolocation, Haptics, Network, Preferences · html5-qrcode · MediaRecorder |
| Mapas | Leaflet, React Leaflet, OpenStreetMap |
| Tiempo real | Supabase Realtime (Broadcast) |
| Backend | Next.js 16, TypeScript, Prisma 5, Zod, bcryptjs, jose (JWT), NextAuth |
| Base de datos | PostgreSQL en Supabase |
| Archivos | Cloudflare R2 (compatible S3) |
