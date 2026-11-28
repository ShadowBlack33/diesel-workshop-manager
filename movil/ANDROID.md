# Generar el APK de Android · HD Taller

La app móvil se empaqueta como APK con **Capacitor**. El APK se conecta al backend publicado en
`https://hd-taller-backend.vercel.app`, así que funciona en cualquier celular con internet.

## Requisitos

- [Node.js LTS](https://nodejs.org)
- [Android Studio](https://developer.android.com/studio) (incluye el SDK de Android y Java)

## 1. Configurar el `.env`

En `movil/.env`:

```env
VITE_API_URL=https://hd-taller-backend.vercel.app
VITE_SUPABASE_URL=https://PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=la-publishable-key
VITE_MODO_DEMO=true
```

## 2. Compilar y crear el proyecto Android

```bash
cd movil
npm install
npm run build
npx cap add android        # solo la primera vez
npx cap sync android
```

## 3. Permisos de los sensores (solo la primera vez)

En `movil/android/app/src/main/AndroidManifest.xml`, antes de la etiqueta `<application>`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-feature android:name="android.hardware.location.gps" android:required="false" />
```

Si vas a usar un backend local con `http://` (no Vercel), agrega también
`android:usesCleartextTraffic="true"` dentro de la etiqueta `<application ...>`.

| Permiso | Sensor | Uso en la app |
|---|---|---|
| `CAMERA` | Cámara | Fotos de entrada, proceso y salida · lector QR |
| `RECORD_AUDIO` | Micrófono | Notas de voz en la bitácora |
| `ACCESS_FINE_LOCATION` | GPS | Ubicación de servicios en campo |
| `VIBRATE` | Vibración | Confirmaciones y avisos de asignación |

## 4. Generar el APK

```bash
npx cap open android
```

En Android Studio espera a que termine de sincronizar (barra de abajo) y luego:
**Build → Build App Bundle(s) / APK(s) → Build APK(s)**.

El archivo queda en:

```
movil/android/app/build/outputs/apk/debug/app-debug.apk
```

## 5. Instalar en el celular

1. Pasa `app-debug.apk` al celular (WhatsApp, Drive o cable).
2. Ábrelo y permite **Instalar apps de origen desconocido** cuando Android lo pida.
3. Abre **HD Taller** → **Usuarios de prueba** → elige un rol.

## Después de cambiar el código

```bash
npm run build
npx cap sync android
```

Y vuelve a generar el APK en Android Studio.
