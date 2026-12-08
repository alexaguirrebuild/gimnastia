<img src=".github/assets/banner.jpg" alt="GimnastIA: la app del gimnasio que retiene al socio nuevo. AI BOOST, Comunidad de Madrid, diciembre de 2026." width="100%">

<div align="center">

[![AI BOOST](https://img.shields.io/badge/AI%20BOOST-Comunidad%20de%20Madrid%20%C2%B7%202026-F2B400?style=for-the-badge&labelColor=0E0F11)](#equipo)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-F2B400?style=for-the-badge&logo=nextdotjs&logoColor=white&labelColor=0E0F11)](https://nextjs.org)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-F2B400?style=for-the-badge&logo=threedotjs&logoColor=white&labelColor=0E0F11)](https://threejs.org)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose-F2B400?style=for-the-badge&logo=google&logoColor=white&labelColor=0E0F11)](https://ai.google.dev/edge/mediapipe)
[![Claude](https://img.shields.io/badge/Claude-Sonnet-F2B400?style=for-the-badge&logo=anthropic&logoColor=white&labelColor=0E0F11)](https://www.anthropic.com)

**[▶ Probar la app](https://gymmate-tau.vercel.app)** · **[🎬 Ver el vídeo (1 min)](https://vimeo.com/1252437080)** · **[📊 Presentación](https://gimnastia-pitch.vercel.app)**

</div>

---

El socio nuevo entra al gimnasio, no sabe por dónde empezar, escanea un QR que es igual para todos y a las pocas semanas se da de baja.

**GimnastIA es la app que el gimnasio le da con su propia marca para que eso no pase.** Conoce las máquinas y la sala de ese centro: le hace la rutina con sus máquinas, un coach le enseña cada máquina en 3D, la cámara del móvil le corrige la sentadilla y, si algo le duele, le cita con el fisio en vez de diagnosticar. El gimnasio ve quién se está enfriando y avisa al entrenador a tiempo.

<div align="center">

| **59 %** | **56 %** | **5.806** | **3.235 M€** |
|:---:|:---:|:---:|:---:|
| de los españoles se ha sentido incómodo en el gimnasio por su forma física | dice que ir al gimnasio le intimida | centros de fitness en España | facturación del sector en 2025 |
| <sub>Planet Fitness España, 2024</sub> | <sub>PureGym UK Fitness Report 2022/23</sub> | <sub>España Activa + Deloitte, 2025</sub> | <sub>España Activa + Deloitte, 2025</sub> |

</div>

<sub>Todas las cifras, con su enlace y dónde se usan, en [FUENTES.md](FUENTES.md).</sub>

## El vídeo

<a href="https://vimeo.com/1252437080"><img src=".github/assets/video.jpg" alt="Ver el vídeo de GimnastIA en Vimeo" width="100%"></a>

Un minuto en dos partes. **Cine:** Javi se apunta, se pierde en la sala y se da de baja; rebobinamos y lo vemos con GimnastIA, con los datos de los estudios encima de la imagen. **Motion:** la app real en el móvil, la estimación de postura, qué gana el gimnasio y cómo se tratan los datos de salud.

## La app

<img src=".github/assets/pantallas.jpg" alt="Cinco pantallas: entrada por QR, rutina de hoy, coach con la máquina en 3D, derivación al fisio y producto de la barra" width="100%">

<table>
<tr>
<td width="58%" valign="top">

| | Qué hace |
|---|---|
| 📲 **Entrada por QR** | Escaneas, pones tu nombre y tienes tu pase y tu rutina. O ves la demo en vídeo y vuelves. |
| 🏋️ **Plan con sus máquinas** | La rutina solo usa máquinas del catálogo de ese gimnasio. Las 12 primeras semanas, una a una. |
| 💬 **Coach en tarjetas** | No responde con un párrafo: enseña la máquina en 3D, dónde está en la sala y los tres pasos para usarla. |
| 📷 **Técnica en vivo** | MediaPipe Pose detecta 33 puntos del cuerpo y mide el ángulo de rodilla, cadera y espalda en cada repetición. |
| 🗺️ **La sala en 3D** | Mapa del gimnasio por zonas con la ruta hasta la máquina. |
| 🩺 **Si duele, el fisio** | No diagnostica: propone una alternativa que no cargue la zona y reserva con una clínica colaboradora. |
| 🥤 **Nutrición y barra** | Menú según su perfil y alergias, y el batido de la barra del gimnasio apartado para la salida. |

</td>
<td width="42%" valign="top">
<img src=".github/assets/demo.gif" alt="La app en movimiento: coach con la máquina en 3D y estimación de postura" width="100%">
</td>
</tr>
</table>

<div align="center">
<img src=".github/assets/app-03-pase.jpg" width="15%" alt="Pase con QR a tu nombre">
<img src=".github/assets/app-08-mapa.jpg" width="15%" alt="Gimnasio en 3D">
<img src=".github/assets/app-09-plan.jpg" width="15%" alt="Plan con IA">
<img src=".github/assets/app-10-tecnica.jpg" width="15%" alt="Técnica en vivo">
<img src=".github/assets/app-11-nutricion.jpg" width="15%" alt="Nutrición">
<img src=".github/assets/app-01-bienvenida.jpg" width="15%" alt="Bienvenida">
</div>

## Para el gimnasio

**Personalización → visitas → fidelización → más meses por socio.** Sin permanencia, cada mes que se queda un socio es una cuota más. El plan hecho con sus máquinas y un coach que responde en la sala atacan justo los primeros meses, cuando más se van.

- **Vende lo que ya vende:** entrenador personal, fisio y la barra salen dentro de las respuestas del coach.
- **Marca blanca:** la app lleva la marca del gimnasio, su catálogo de máquinas y su sala.
- **Siguiente paso, alerta de 7 días:** si un socio nuevo no viene en una semana, el entrenador recibe el aviso con el mensaje ya escrito. Está en el pitch; en el prototipo aún no.

## Cómo funciona

```mermaid
flowchart LR
    Q["QR en la recepción"] --> A["App del socio<br/>Next.js 16 · móvil"]
    A --> P[("Perfil y salud<br/>solo en el móvil")]
    A --> C["Coach y plan"]
    C -->|con clave| IA["Claude Sonnet<br/>solo elige del catálogo"]
    C -->|sin clave o si falla| L["Motor local"]
    IA --> V{"Validación<br/>del catálogo"}
    L --> V
    V --> T["Tarjetas: máquina 3D,<br/>pasos, fisio, barra"]
    A --> M["MediaPipe Pose<br/>en el dispositivo"]
    M --> K["Ángulos y aviso<br/>de técnica"]
```

| Pieza | Cómo está hecha |
|---|---|
| Catálogo del gimnasio | Máquinas, zonas y ejercicios en `src/lib/seed.ts`. La IA solo puede elegir ids de ahí y el código lo valida. |
| Coach | `src/lib/coach.ts` y `src/lib/coachIA.ts`: respuesta estructurada en tarjetas. Sin clave responde un motor local y la app sigue funcionando. |
| Plan y nutrición | `src/lib/ai.ts`, `plan.ts`, `nutrition.ts`: sin dietas extremas; menores, embarazo y condiciones médicas se derivan a un profesional. |
| Técnica | `src/lib/pose.ts` y `referencia.ts`: MediaPipe Tasks Vision en el navegador, con referencias grabadas por entrenadores. |
| 3D | React Three Fiber: máquinas en vitrina, sala por zonas y ruta (`GymMap3D.tsx`, `route.ts`). |

## Datos de salud

- El perfil, las lesiones y los datos de salud se guardan **en el dispositivo**. El servidor no guarda perfiles.
- El vídeo de la cámara **no sale del móvil**: la estimación de postura corre en el navegador.
- A la IA no van ni el nombre ni las condiciones médicas: recibe el nivel, el objetivo y el catálogo, y devuelve ids del catálogo.
- **Nunca diagnostica.** Ante dolor deriva a fisioterapia de un centro sanitario autorizado.
- Pensado para producción con consentimiento explícito para datos de salud (RGPD, art. 9) y el gimnasio como responsable del tratamiento (art. 28). El prototipo no tiene cuentas: el gimnasio y sus datos son de ejemplo.

## Cómo hicimos el vídeo

<img src=".github/assets/storyboard.jpg" alt="Storyboard: los siete fotogramas de inicio de la parte de cine" width="100%">

<table>
<tr>
<td width="50%"><img src=".github/assets/personaje.jpg" alt="Hoja de personaje de Javi" width="100%"></td>
<td width="50%"><img src=".github/assets/gimnasio.jpg" alt="Hoja de localización del gimnasio" width="100%"></td>
</tr>
</table>

1. **Hojas de personaje y de localización** para que Javi y la sala fueran los mismos en todos los planos (personaje ficticio, sala sin marcas).
2. **Fotogramas de inicio** de cada plano generados con IA a partir de esas hojas.
3. **Animación con diálogo** de cada plano con Omni Flash, una frase por plano.
4. **Motion** en HTML con HyperFrames: la app real grabada en el móvil, la estimación de postura dibujada y los datos con su fuente.
5. **Voz de narrador y música** compuestas para el vídeo con ElevenLabs, con la música agachada bajo las voces y mezcla a −14 LUFS.

## Ejecutarlo

Requiere Node 22 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 20 pruebas: nutrición segura, planes, coach, rutas, técnica y salud
```

- **IA (opcional):** copia `.env.example` a `.env.local` y pon `ANTHROPIC_API_KEY`. Sin clave, o si la API falla, responde el motor local.
- **Demo:** al entrar pide tu nombre y crea tu rutina. Para empezar de nuevo, Configuración → «Volver a la bienvenida».
- **Presentación:** `presentacion/` (HTML; `npm run exportar` genera el .pptx).

## Equipo

Grupo 1 del hackathon **AI BOOST** de la Comunidad de Madrid.

- **Xingyi Wu**: estudiante de Ingeniería de Telecomunicación en la Universidad Carlos III de Madrid.
- **Alex Aguirre**: estudiante de ADE y autónomo especializado en IA ([THEOVERCODE](https://theovercode.ai)).
- **Miguel Campo**: especialista en paid media en Grupo Proeduca (UNIR).
- **Kaouthar Idahouyen**: estudiante del máster en Neurorrehabilitación en la URJC.

<sub>Prototipo de hackathon. El gimnasio, las máquinas y los datos de la demo son de ejemplo.</sub>
