# GymMate

Plan Premium para un gimnasio: entrenamiento y nutrición con IA que solo usa **sus** máquinas, mapa 3D con ruta, ocupación en vivo y análisis de técnica con la cámara.

## Arranque

Requiere Node 22 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # reglas de nutrición, planes, rutas y análisis de técnica
```

- **IA:** copia `.env.example` a `.env.local` y pon `ANTHROPIC_API_KEY`. Sin clave, o si la API falla, se usa un plan local y la demo sigue.
- **Usuarios de demo:** Lucía (principiante) y Marcos (intermedio), ya con plan. Cambia de usuario en Perfil.
- **Empezar de cero:** para el servidor y borra la carpeta `data/`.

### En el móvil

La cámara solo funciona con HTTPS o en `localhost`:

- **Android por USB (lo más fiable):** en `chrome://inspect` activa *Port forwarding* `3000 → localhost:3000` y abre `http://localhost:3000` en el móvil.
- **Wi-Fi:** `npm run dev:https` y abre `https://IP-DEL-ORDENADOR:3000`. La primera vez Next instala un certificado local y pide permiso; en el móvil hay que aceptar el aviso.

Para que los QR sirvan en el móvil, abre `/admin` con la misma dirección que use el móvil, no con `localhost`.

### Sin internet

El modelo de pose (5,8 MB) se descarga de Google la primera vez. Para tenerlo en local:

```bash
mkdir -p public/models
curl -o public/models/pose_landmarker_lite.task https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task
```

Los vídeos son de YouTube y necesitan conexión. Los ejercicios sin vídeo muestran un placeholder.

## Guion de demo (3 minutos)

Antes: `npm run dev`, abre una vez la cámara para cargar el modelo, `/admin` en el portátil con **Liberar todas**, y la app en el móvil.

1. **0:00 · Gancho.** Inicio: "Un chatbot no sabe qué máquinas hay en tu gimnasio. GymMate sí." Enseña el plano en vivo.
2. **0:20 · Alta.** *Crear mi plan* → principiante, perder grasa, 3 días → *Generar mi plan*. Enseña que cada ejercicio lleva su máquina, y la pestaña Nutrición con el aviso.
3. **1:00 · Hoy y mapa.** *Hoy* → primer ejercicio → *¿Dónde está?* → ruta desde la entrada → *Centrar en la máquina* → volver con ←.
4. **1:30 · Ocupación.** En `/admin`, marca esa máquina como ocupada. En unos 3 segundos aparece el aviso en el móvil → *Cambiar a esta*.
5. **2:00 · Técnica.** Enseña el vídeo → *Analizar mi técnica* → tres sentadillas: una corta ("¡Baja más!") y dos buenas → *Terminar* → resumen.
6. **2:45 · Cierre.** *Simular hora punta* y mapa de calor: "El gimnasio también sabe qué máquina comprar."

Plan B si falla la red: entra como Lucía, que ya tiene plan.

## Cómo está hecho

| Parte | Dónde |
|---|---|
| Catálogo del gimnasio (máquinas, ejercicios, usuarios) | `src/lib/seed.ts` |
| Reglas de nutrición y alergias | `src/lib/nutrition.ts` |
| Planes, validación de la IA y alternativas | `src/lib/plan.ts`, `src/lib/ai.ts` |
| Ruta en el mapa | `src/lib/route.ts` |
| Análisis de técnica y umbrales | `src/lib/pose.ts` |
| SQLite | `src/lib/db.ts` (archivo en `data/`) |

Es un prototipo sin autenticación: cualquiera que llegue al servidor ve los perfiles y puede usar `/admin`. No lo publiques así con datos reales.
