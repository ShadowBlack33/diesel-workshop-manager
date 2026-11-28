<div align="center">

<img src="movil/public/icono.svg" alt="HD Taller" width="96" />

# 🔧 Diesel Workshop Manager

### Sistema móvil de órdenes de trabajo para **Herramientas Diesel S.A.S**

App móvil + backend propio para que técnicos, secretaria y gerentes sigan cada vehículo o pieza del taller en tiempo real: estado tipo semáforo, etiquetas QR, fotos por etapa, notas de voz y ubicación GPS.

![Ionic](https://img.shields.io/badge/Ionic_9-3880FF?style=for-the-badge&logo=ionic&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Capacitor](https://img.shields.io/badge/Capacitor_8-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
<br/>
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

[**📱 App en vivo**](https://hd-taller-movil.vercel.app) · [**🖥️ Panel web / API**](https://hd-taller-backend.vercel.app) · [**🎨 Prototipo (Lovable)**](https://wrench-order-tracker.lovable.app) · [**📄 Documento final**](docs/DOCUMENTO_FINAL.md)

</div>

---

## 📌 Tabla de contenido

- [El problema](#-el-problema)
- [La solución](#-la-solución)
- [Funcionalidades](#-funcionalidades)
- [Sensores del dispositivo](#-sensores-del-dispositivo)
- [Arquitectura](#️-arquitectura)
- [Stack tecnológico](#-stack-tecnológico)
- [APIs de backend consumidas](#-apis-de-backend-consumidas)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Cómo ejecutarlo](#-cómo-ejecutarlo)
- [Usuarios de prueba](#-usuarios-de-prueba)
- [Generar el APK](#-generar-el-apk-android)
- [Equipo](#-equipo)
- [Enlaces](#-enlaces)

---

## 🧩 El problema

Herramientas Diesel S.A.S es un taller de Cali con más de 30 años en inyección diesel (Common Rail, bombas, inyectores, turbos, rectificadora de motores) que atiende concesionarios, transporte de carga y escolar, e ingenios azucareros del Valle del Cauca.

El seguimiento de los trabajos se hacía **en papel y de palabra**: no había un registro claro del estado de cada vehículo o pieza, de quién lo atendía, en qué condición llegó ni qué se le hizo.

## 💡 La solución

Cada orden de trabajo tiene:

| | |
|---|---|
| 🚦 **Estado semáforo** | Pendiente → En proceso → Listo → Entregado |
| 🚚 **Vehículo o pieza** | Placa, marca, modelo, kilometraje · o tipo, marca, referencia |
| 🛠️ **Servicios** | Del catálogo real del taller (Common Rail, bombas, turbos, HEUI, Cummins…) |
| 👷 **Técnico asignado** | Con aviso en vivo y vibración al asignarle una orden |
| 📸 **Fotos por etapa** | Cómo entró, durante el proceso y cómo salió |
| 🎙️ **Bitácora** | Notas escritas, notas de voz y ubicación GPS para servicios en campo |
| 🏷️ **Etiqueta QR** | Se pega en el vehículo o la pieza y abre la orden al escanearla |

## ✨ Funcionalidades

| Pantalla | Qué hace |
|---|---|
| **Login** | Inicio de sesión real contra la base de datos (bcrypt + JWT). Permite cambiar la URL del servidor. |
| **Tablero** | Semáforo con el conteo por estado, filtro "Asignadas a mí" y órdenes urgentes (más de 24 h sin técnico). Se actualiza en vivo. |
| **Detalle de orden** | Estado, cliente (llamar con un toque), técnico, fotos, bitácora, mapa y etiqueta QR. |
| **Escanear QR** | Lector con la cámara, lectura desde una foto o búsqueda por número de orden. |
| **Nueva orden** | Formulario para vehículo o pieza, cliente, servicios y técnico. |
| **Historial** | Búsqueda por cliente, placa o referencia, filtros por estado y técnico, scroll infinito. |
| **Usuarios** | Registro de usuarios y activación / desactivación (solo gerente). |
| **Mi perfil** | Datos del usuario, estado de cada sensor con botón para probarlo y cierre de sesión. |

### 🔐 Roles y permisos

| Acción | Técnico | Secretaria | Gerente |
|---|:-:|:-:|:-:|
| Ver tablero, detalle y escanear QR | ✅ | ✅ | ✅ |
| Cambiar estado, subir fotos y notas | ✅ | ✅ | ✅ |
| Crear órdenes, asignar técnico, historial | | ✅ | ✅ |
| Eliminar órdenes y gestionar usuarios | | | ✅ |

Los permisos se validan **en la app** (rutas de `AdminRoutes` por rol) y **en el backend** (cada endpoint revisa el rol del token).

## 📡 Sensores del dispositivo

| Sensor | Plugin | Uso en el taller |
|---|---|---|
| 📷 Cámara | `@capacitor/camera` | Evidencia fotográfica de entrada, proceso y salida |
| 🔳 Cámara (QR) | `html5-qrcode` | Abrir la orden escaneando su etiqueta |
| 🎙️ Micrófono | `MediaRecorder` | Dictar la bitácora sin escribir con las manos sucias |
| 📍 GPS | `@capacitor/geolocation` | Registrar dónde se hizo un servicio en campo |
| 📳 Vibración | `@capacitor/haptics` | Confirmar cambios de estado, escaneos y asignaciones |
| 📶 Red | `@capacitor/network` | Avisar sin conexión y mostrar lo último guardado |
| 💾 Memoria | `@capacitor/preferences` | Sesión, caché del tablero y de cada orden, último QR |

## 🏗️ Arquitectura

```
┌──────────────────────┐        ┌──────────────────────┐
│  App móvil (Ionic)   │  REST  │  Backend Next.js     │
│  React + Capacitor   │ ─────► │  API + Prisma        │──► PostgreSQL (Supabase)
│  Android / Web       │ ◄───── │  JWT / NextAuth      │──► Cloudflare R2 (fotos, audios)
└─────────┬────────────┘        └──────────┬───────────┘
          │      Supabase Realtime         │
          └──────── (avisos) ◄─────────────┘
```

- La app **nunca** habla directo con la base de datos: todo pasa por la API, que valida token y rol.
- Fotos y audios se suben **directo a Cloudflare R2** con una URL firmada que entrega la API.
- Después de cada cambio la API emite un aviso por **Supabase Realtime** y todas las apps abiertas se actualizan.

**Modelo de datos:** `Usuario` · `Cliente` · `Trabajo` · `ServicioTrabajo` · `Bitacora` (con latitud y longitud) · `Foto`

## 🧰 Stack tecnológico

| Capa | Tecnologías |
|---|---|
| **App móvil** | Ionic React 9, React 19, Capacitor 8, Vite, Sass (CSS Modules) |
| **Navegación** | @ionic/react-router + React Router 6 |
| **Mapas** | Leaflet, React Leaflet, OpenStreetMap |
| **Tiempo real** | Supabase Realtime (Broadcast) |
| **Backend** | Next.js 16, TypeScript, Prisma 5, Zod, bcryptjs, jose (JWT), NextAuth |
| **Base de datos** | PostgreSQL en Supabase |
| **Archivos** | Cloudflare R2 (compatible con S3) |
| **Despliegue** | Vercel (app web y backend) · APK Android con Capacitor |

## 🔌 APIs de backend consumidas

API REST propia (`backend/src/app/api`). Todas, excepto el login, requieren `Authorization: Bearer <token>` (app móvil) o sesión (panel web).

| Método | Ruta | Uso |
|---|---|---|
| `POST` | `/api/mobile/login` | Inicio de sesión de la app, devuelve token JWT |
| `GET` | `/api/trabajos?activos=1` | Tablero semáforo |
| `GET` | `/api/trabajos?q=&estado=&tecnicoId=&pagina=` | Historial con filtros |
| `GET` | `/api/trabajos?numero=` | Buscar orden por número (escáner) |
| `POST` | `/api/trabajos` | Crear orden (gerente, secretaria) |
| `GET` | `/api/trabajos/:id` | Detalle con bitácora y fotos |
| `PATCH` | `/api/trabajos/:id` | Cambiar estado / asignar técnico |
| `DELETE` | `/api/trabajos/:id` | Eliminar orden (gerente) |
| `POST` | `/api/bitacora` | Nota de texto, audio y ubicación GPS |
| `PATCH` / `DELETE` | `/api/bitacora/:id` | Editar / eliminar nota |
| `POST` | `/api/fotos/upload` | URL firmada para subir foto o audio a R2 |
| `POST` / `DELETE` | `/api/fotos/:id` | Confirmar subida / eliminar foto |
| `GET` | `/api/usuarios` | Lista de usuarios para asignar |
| `POST` | `/api/usuarios` | Registro de usuarios (gerente) |
| `PATCH` | `/api/usuarios/:id` | Activar / desactivar usuario (gerente) |

**Servicios externos:** Supabase (PostgreSQL y Realtime) · Cloudflare R2 · OpenStreetMap

## 📂 Estructura del proyecto

```
diesel-workshop-manager/
├── backend/   API REST + panel web (Next.js, Prisma, PostgreSQL en Supabase)
├── movil/     App móvil (Ionic React + Capacitor) → web y APK Android
└── docs/      Documento final (alcance y tecnologías)
```

```
movil/src/
├── helpers/     api, formato, constantes, almacenamiento, qr, supabase, usuariosDemo
├── context/     AuthContext · ConexionContext · TiempoRealContext
├── hooks/       useAuth, useCamara, useGrabadora, useUbicacion, useVibracion, useConexion,
│                useTiempoReal, useTrabajos, useTrabajo, useAviso, useDebounce
├── routes/      AppRoutes · UserRoutes · AdminRoutes
├── pages/       Login, Tablero, DetalleTrabajo, Escanear, NuevoTrabajo, Historial, Usuarios, Perfil
│                (cada una con su .jsx y .module.scss)
├── components/
│   ├── shared/   Menu, Cabecera, BannerConexion, IndicadorTiempoReal
│   ├── Login/    UsuariosPrueba
│   ├── Tablero/  TarjetaTrabajo, ResumenEstados
│   ├── Detalle/  SelectorEstado, InfoTrabajo, AsignarTecnico, GaleriaFotos,
│   │             Bitacora, NotaBitacora, MapaUbicacion, EtiquetaQr
│   └── Usuarios/ FormularioUsuario
└── theme/       variables.css, global.scss
```

## 🚀 Cómo ejecutarlo

**Requisitos:** [Node.js 20+](https://nodejs.org) y un proyecto en Supabase y Cloudflare R2.

### 1. Backend

```bash
cd backend
npm install --legacy-peer-deps
cp .env.example .env        # completa las variables
npm run db:push             # crea las tablas
npm run seed                # usuarios del taller
npm run seed:demo           # usuarios de prueba
npm run dev                 # http://localhost:3000
```

### 2. App móvil

```bash
cd movil
npm install
cp .env.example .env        # VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm run dev                 # http://localhost:5173
```

> 📱 **En el celular (misma Wi-Fi):** abre `http://IP-DEL-PC:5173` y en el login, botón **Servidor**, pon `http://IP-DEL-PC:3000`. La IP sale con `ipconfig`.

### 3. CORS de Cloudflare R2 (una sola vez)

R2 → bucket → Settings → CORS Policy:

```json
[{ "AllowedOrigins": ["*"], "AllowedMethods": ["GET", "PUT"], "AllowedHeaders": ["*"], "MaxAgeSeconds": 3600 }]
```

## 👤 Usuarios de prueba

Aparecen como botones en el login cuando `VITE_MODO_DEMO=true` / `NEXT_PUBLIC_MODO_DEMO=true`.

| Rol | Email | Contraseña |
|---|---|---|
| Gerente | demo.gerente@hdtaller.com | Demo2026 |
| Secretaria | demo.secretaria@hdtaller.com | Demo2026 |
| Técnico | demo.tecnico@hdtaller.com | Demo2026 |

## 🤖 Generar el APK (Android)

Requisito: [Android Studio](https://developer.android.com/studio).

```bash
cd movil
npm run build
npx cap add android        # solo la primera vez
npx cap sync android
npx cap open android
```

Solo la primera vez, en `movil/android/app/src/main/AndroidManifest.xml`:

1. En `<application ...>` agrega `android:usesCleartextTraffic="true"`.
2. Antes de `<application>` agrega:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-feature android:name="android.hardware.location.gps" android:required="false" />
```

En Android Studio: **Build → Build APK(s)**. Queda en `movil/android/app/build/outputs/apk/debug/app-debug.apk`.

## 👥 Equipo

| Integrante | Rama | Aporte principal |
|---|---|---|
| **José David Mesa** | `feature/jose` | Tablero, detalle de orden, fotos, bitácora y tiempo real |
| **Carlos Orozco** | `feature/carlos` | API de usuarios, historial, nueva orden, gestión de usuarios, escáner QR, GPS, sensor de red, perfil y documento final |

Proyecto final del curso **Desarrollo de Software para Plataformas Móviles** · Universidad Autónoma de Occidente (UAO) · Cali, Colombia · 2026-2

## 🔗 Enlaces

- 📱 **App en vivo:** https://hd-taller-movil.vercel.app
- 🖥️ **Panel web / API:** https://hd-taller-backend.vercel.app
- 🎨 **Prototipo (Lovable):** [wrench-order-tracker.lovable.app](https://wrench-order-tracker.lovable.app)
- 📄 **Documento final:** [`docs/DOCUMENTO_FINAL.md`](docs/DOCUMENTO_FINAL.md)
