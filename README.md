# GimnastIA

Entrenador personal con IA que un gimnasio ofrece a sus socios con su propia marca. Conoce las máquinas y la sala de ese gimnasio: coach para dudas en la sala, plan de entrenamiento y nutrición, gimnasio en 3D, técnica con la cámara y datos de salud.

Proyecto del **Grupo 1** para el hackathon AI Boost de la Comunidad de Madrid.

- App desplegada: https://gymmate-tau.vercel.app
- Presentación: https://gimnastia-pitch.vercel.app (fuentes de los datos en [FUENTES.md](FUENTES.md))

## Cómo ejecutarlo

Requiere Node 22 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 20 pruebas: nutrición segura, planes, coach, rutas, técnica y salud
```

- **IA (opcional):** copia `.env.example` a `.env.local` y pon `ANTHROPIC_API_KEY`. Sin clave, o si la API falla, responde un motor local y la app sigue funcionando.
- **Demo:** entra como Lucía (principiante) o Marcos (intermedio); se cambian en Configuración. Ahí también se activa o desactiva el plan Premium.

## Cómo está hecho

| Parte | Dónde |
|---|---|
| Catálogo del gimnasio (máquinas, ejercicios) | `src/lib/seed.ts` |
| Coach y su IA | `src/lib/coach.ts`, `src/lib/coachIA.ts`, `src/app/api/coach` |
| Plan con IA y reglas de nutrición seguras | `src/lib/ai.ts`, `src/lib/plan.ts`, `src/lib/nutrition.ts` |
| Técnica con cámara (MediaPipe) y referencia de entrenadores | `src/lib/pose.ts`, `src/lib/referencia.ts` |
| Gimnasio 3D, ruta y animaciones de ejercicios | `src/components/GymMap3D.tsx`, `src/lib/route.ts`, `src/lib/figura.ts` |
| Presentación (HTML; `npm run exportar` genera el .pptx) | `presentacion/` |

Seguridad: la IA solo puede elegir máquinas del catálogo del centro y el código lo valida; en nutrición no hay dietas extremas y los casos de riesgo (menores, embarazo, condiciones médicas) se derivan a un profesional; el vídeo de la cámara no sale del móvil; perfil y datos de salud se guardan en el dispositivo. Es un prototipo sin cuentas: el gimnasio y sus datos son de ejemplo.

## Equipo

- **Xingyi Wu**: estudiante de Ingeniería de Telecomunicación en la Universidad Carlos III de Madrid.
- **Miguel Campo**: especialista en paid media en Grupo Proeduca (UNIR); está lanzando su agencia de marketing digital.
- **Alex Aguirre**: estudiante de ADE y autónomo especializado en IA.
- **Kaouthar Idahouyen**: estudiante del máster en Neurorrehabilitación en la URJC.
