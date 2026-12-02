# Grupo-5-GYM: GymMate

Prototipo de app para gimnasios: panel del socio, funciones Premium con IA y recorrido 3D de la sala para la web del gimnasio.

| Plan normal | Premium con IA |
|---|---|
| Reserva, Entrenamientos, Gimnasio 3D, Home Fitness, QR de acceso | Entreno guiado, Plan con IA, Nutrición IA, Técnica en vivo, Salud y reloj |

En el plan normal, las funciones Premium salen en gris. Se activan en **Configuración** (sin pago en el prototipo).

## Arranque

Requiere Node 22 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
npm test
```

- **IA:** copia `.env.example` a `.env.local` y pon `ANTHROPIC_API_KEY`. Sin clave, o si la API falla, se usa un plan local.
- **Usuarios de demo:** Lucía y Marcos, ya con plan. Se cambian en Configuración.

## Publicar en Vercel

1. En [vercel.com/new](https://vercel.com/new), importa este repositorio. No hay que cambiar ningún ajuste.
2. Opcional: en *Environment Variables*, añade `ANTHROPIC_API_KEY`. Pon antes un límite de gasto en la consola de Anthropic: la ruta es pública y su límite por IP es básico.

Con HTTPS, la cámara funciona en el móvil sin nada más.

## Backend y datos

- `POST /api/plan` recibe el perfil, llama a Claude, valida la respuesta y devuelve el plan. No guarda nada.
- Perfiles, planes, series, reservas y datos de salud se guardan en el dispositivo (`localStorage`). Al cambiar de móvil o borrar el navegador, se pierden.
- No hay cuentas ni pagos: Premium es un interruptor, no una barrera de seguridad.

## Técnica: entrenar la referencia

La cámara detecta el cuerpo con MediaPipe en el propio móvil. Hay dos capas:

1. **Reglas generales** en vivo: profundidad, rodillas, tronco, rango, codo.
2. **Referencia de entrenador:** la nota de 0 a 100 compara cada repetición con las grabadas.

Para entrenarla: Configuración → *Entrenar la técnica de referencia* → graba al menos 5 repeticiones perfectas por ejercicio (mejor 30 o más, de varias personas). Solo se guardan ángulos, nunca vídeo. Exporta `referencias.json` y sustituye `src/data/referencias.json` para que llegue a todos los socios. **El archivo está vacío: falta grabar a entrenadores reales.**

## Vídeos de los ejercicios

Cada ejercicio tiene una animación 3D generada por código (`src/lib/figura.ts`). Si el gimnasio da un vídeo, ponlo en `public/videos/` y apúntalo en `VIDEOS_GIMNASIO` de `src/lib/seed.ts`.

## Recorrido 3D en la web del gimnasio

`/tour` es público y se incrusta con el código de Configuración:

```html
<iframe src="https://TU-DOMINIO/tour" title="Recorrido 3D del gimnasio" width="100%" height="640" style="border:0" loading="lazy"></iframe>
```

El plano sale de `src/lib/seed.ts` (zonas y máquinas).

## Salud y Apple Watch

Una web no puede leer Apple Salud. El prototipo importa los datos con un Atajo de iOS por el portapapeles. La sincronización automática necesita una app nativa (HealthKit / Health Connect).

## Sin internet

El modelo de pose (5,8 MB) se descarga de Google la primera vez. Para tenerlo en local:

```bash
mkdir -p public/models
curl -o public/models/pose_landmarker_lite.task https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task
```
