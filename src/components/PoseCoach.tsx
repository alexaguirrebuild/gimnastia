"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { crearAnalizador, errorPrincipal, MENSAJE, type Lectura, type Muestra, type Punto } from "@/lib/pose";
import { comparar, entrenar, MIN_REPS, remuestrear } from "@/lib/referencia";
import type { Analisis } from "@/lib/types";
import { useApp } from "./AppProvider";
import { Aviso } from "./ui";

const MODELO = "/models/pose_landmarker_lite.task"; // copia local opcional (ver README)
const MODELO_CDN = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const HUESOS = [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]] as const;
const COLOR = { ok: "#35c46b", mal: "#ff5a4f", neutro: "#ffb02e" };
const CERO: Lectura = { visible: false, mensaje: "Colócate delante de la cámara", tono: "neutro", total: 0, validas: 0, errores: {}, rep: null };

let cache: Promise<PoseLandmarker> | null = null;
async function crear(): Promise<PoseLandmarker> {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks("/wasm");
  const local = await fetch(MODELO).catch(() => null);
  const res = local?.ok ? local : await fetch(MODELO_CDN);
  if (!res.ok) throw new Error("modelo");
  const modelAssetBuffer = new Uint8Array(await res.arrayBuffer());
  const con = (delegate: "GPU" | "CPU") => PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: modelAssetBuffer.slice(), delegate }, runningMode: "VIDEO", numPoses: 1 });
  return con("GPU").catch(() => con("CPU"));
}
const cargarModelo = () => (cache ??= crear().catch((e) => { cache = null; throw e; }));

function mensajeError(e: unknown) {
  const n = (e as Error).name;
  if (n === "NotAllowedError") return "No tenemos permiso para usar la cámara. Actívalo en los ajustes del navegador y vuelve a intentarlo.";
  if (n === "NotFoundError" || n === "OverconstrainedError") return "No encontramos una cámara en este dispositivo.";
  if (n === "NotReadableError") return "Otra aplicación está usando la cámara. Ciérrala y vuelve a intentarlo.";
  if (n === "InsecureContext") return "El navegador solo permite la cámara con HTTPS o en localhost.";
  return "No se ha podido cargar el análisis. Comprueba la conexión y vuelve a intentarlo.";
}

function dibujar(canvas: HTMLCanvasElement, v: HTMLVideoElement, p: Punto[] | undefined, color: string) {
  if (canvas.width !== v.videoWidth || canvas.height !== v.videoHeight) { canvas.width = v.videoWidth; canvas.height = v.videoHeight; }
  const g = canvas.getContext("2d")!;
  g.clearRect(0, 0, canvas.width, canvas.height);
  if (!p) return;
  const ve = (i: number) => (p[i].visibility ?? 0) > 0.4;
  g.lineWidth = Math.max(4, canvas.width / 120);
  g.lineCap = "round";
  g.strokeStyle = color;
  g.fillStyle = "#f3f1ea";
  for (const [a, b] of HUESOS) if (ve(a) && ve(b)) {
    g.beginPath();
    g.moveTo(p[a].x * canvas.width, p[a].y * canvas.height);
    g.lineTo(p[b].x * canvas.width, p[b].y * canvas.height);
    g.stroke();
  }
  for (const i of new Set(HUESOS.flat())) if (ve(i)) {
    g.beginPath();
    g.arc(p[i].x * canvas.width, p[i].y * canvas.height, g.lineWidth * 0.9, 0, Math.PI * 2);
    g.fill();
  }
}

/** `grabar`: un entrenador graba repeticiones correctas para entrenar la referencia. */
export function PoseCoach({ nombre, tipo, grabar = false }: { nombre: string; tipo: Analisis; grabar?: boolean }) {
  const app = useApp();
  const reps = app?.referencias[tipo];
  const modelo = useMemo(() => (reps && !grabar ? entrenar(reps) : null), [reps, grabar]);
  const [notas, setNotas] = useState<{ nota: number; detalle: string | null }[]>([]);
  const [grabadas, setGrabadas] = useState<Muestra[][]>([]);
  const volver = grabar ? "/entrenador" : "/hoy";
  const [fase, setFase] = useState<"inicio" | "cargando" | "activo" | "resumen">("inicio");
  const [camara, setCamara] = useState<"user" | "environment">("user");
  const [error, setError] = useState("");
  const [l, setL] = useState<Lectura>(CERO);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const analizador = useRef(crearAnalizador(tipo));
  const sesion = useRef(0); // invalida arranques y bucles antiguos
  const raf = useRef(0);
  const stream = useRef<MediaStream | null>(null);

  const parar = useCallback(() => {
    sesion.current++;
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);
  useEffect(() => {
    cargarModelo().catch(() => {}); // precarga; si falla se avisa al arrancar
    return parar;
  }, [parar]);

  async function arrancar(modo: "user" | "environment", nueva: boolean) {
    parar();
    const id = sesion.current;
    setError("");
    setFase("cargando");
    setCamara(modo);
    if (nueva) { analizador.current = crearAnalizador(tipo); setL(CERO); setNotas([]); setGrabadas([]); }
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: "InsecureContext" });
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: modo, width: { ideal: 640 }, height: { ideal: 480 } } });
      if (id !== sesion.current) { s.getTracks().forEach((t) => t.stop()); return; }
      stream.current = s;
      const pose = await cargarModelo();
      if (id !== sesion.current) return;
      const v = video.current!;
      v.srcObject = s;
      await v.play();
      if (id !== sesion.current) return;
      setFase("activo");
      let ultimo = -1, clave = "";
      const bucle = () => {
        if (id !== sesion.current) return;
        raf.current = requestAnimationFrame(bucle);
        if (v.currentTime === ultimo || v.readyState < 2) return;
        ultimo = v.currentTime;
        const ahora = performance.now();
        const r = pose.detectForVideo(v, ahora);
        const lectura: Lectura = r.worldLandmarks[0] ? analizador.current.procesar(r.worldLandmarks[0], ahora) : analizador.current.procesar([], ahora);
        dibujar(canvas.current!, v, r.landmarks[0], COLOR[lectura.tono]);
        if (lectura.rep) {
          const rep = lectura.rep;
          if (grabar) setGrabadas((x) => [...x, remuestrear(rep)]);
          else if (modelo) setNotas((x) => [...x, comparar(tipo, modelo, rep)]);
        }
        const k = `${lectura.mensaje}|${lectura.total}|${lectura.validas}`;
        if (k !== clave) { clave = k; setL(lectura); }
      };
      bucle();
    } catch (e) {
      if (id !== sesion.current) return;
      console.error(e);
      parar();
      setError(mensajeError(e));
      setFase("inicio");
    }
  }

  const ultima = notas.at(-1);
  const media = notas.length ? Math.round(notas.reduce((s, n) => s + n.nota, 0) / notas.length) : null;
  const detalle = notas.reduce<(typeof notas)[number] | null>((p, n) => (n.detalle && (!p || n.nota < p.nota) ? n : p), null)?.detalle;
  function guardarReferencia() {
    app!.actualizar((x) => ({ referencias: { ...x.referencias, [tipo]: [...x.referencias[tipo], ...grabadas] } }));
    setGrabadas([]);
  }
  const principal = errorPrincipal(l.errores);
  const activo = fase === "activo" || fase === "cargando";
  const espejo = camara === "user" ? "-scale-x-100" : "";

  return (
    <main className={activo ? "fixed inset-0 bg-black" : "mx-auto w-full max-w-lg space-y-4 px-4 pt-6 pb-10"}>
      <div className={activo ? "absolute inset-0" : "hidden"}>
        <video ref={video} playsInline muted className={`size-full object-contain ${espejo}`} />
        <canvas ref={canvas} className={`absolute inset-0 size-full object-contain ${espejo}`} />
      </div>

      {activo && (
        <>
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-gradient-to-b from-black/80 to-transparent p-4">
            <p className="text-6xl leading-none font-extrabold tabular-nums">{l.validas}<span className="text-2xl text-suave">/{l.total}</span><span className="mt-1 block text-sm font-semibold text-suave">reps válidas</span>{ultima && <span className="mt-2 block text-2xl text-texto">Técnica {ultima.nota}<span className="text-base text-suave">/100</span></span>}</p>
            <button className="btn-2" onClick={() => arrancar(camara === "user" ? "environment" : "user", false)}>Girar cámara</button>
          </div>
          <div className="absolute inset-x-0 bottom-0 space-y-3 bg-gradient-to-t from-black/90 to-transparent p-4 pt-16 pb-[calc(1rem+env(safe-area-inset-bottom))] text-center">
            <p aria-live="polite" className="text-4xl leading-tight font-extrabold text-balance" style={{ color: COLOR[l.tono] }}>{fase === "cargando" ? "Preparando la cámara…" : l.mensaje}</p>
            {ultima?.detalle && <p className="text-lg font-semibold">{ultima.detalle}</p>}
            <p className="text-xs text-suave">El vídeo se analiza en tu móvil y no sale de él.</p>
            <button className="btn-1 w-full" onClick={() => { parar(); setFase("resumen"); }}>Terminar</button>
          </div>
        </>
      )}

      {fase === "inicio" && (
        <div className="entra space-y-4">
          <h1 className="text-3xl font-extrabold">{grabar ? "Grabar referencia" : "Técnica"}: {nombre}</h1>
          {grabar && <Aviso>Haz repeticiones con técnica impecable. Solo se guardan los ángulos de las que pasan todas las reglas; el vídeo no se graba.</Aviso>}
          {!grabar && !modelo && <Aviso>Todavía no hay referencia de entrenador para este ejercicio (mínimo {MIN_REPS} repeticiones): se revisa con reglas generales.</Aviso>}
          <section className="card space-y-2">
            <h2 className="font-bold">Antes de empezar</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-suave">
              <li>Apoya el móvil a unos 2 metros, a la altura de la cadera.</li>
              <li>{tipo === "sentadilla" ? "Que se te vea de pies a cabeza. De frente también se revisan las rodillas." : "Ponte de lado o en diagonal, con hombro, codo y muñeca a la vista."}</li>
              <li>Busca buena luz y que no pase gente por delante.</li>
            </ul>
          </section>
          <Aviso>Todo se procesa en tu móvil: el vídeo no se graba ni sale del dispositivo. Es una ayuda orientativa; para si notas dolor.</Aviso>
          {error && <Aviso tono="error">{error}</Aviso>}
          <button className="btn-1 w-full" onClick={() => arrancar("user", true)}>Usar cámara frontal</button>
          <button className="btn-2 w-full" onClick={() => arrancar("environment", true)}>Usar cámara trasera</button>
          <Link href={volver} className="btn w-full text-suave">Volver</Link>
        </div>
      )}

      {fase === "resumen" && (
        <div className="entra space-y-4 text-center">
          <h1 className="text-3xl font-extrabold">Resumen de la serie</h1>
          <div className="card py-8">
            <p className="text-7xl font-extrabold tabular-nums">{l.validas}<span className="text-3xl text-suave">/{l.total}</span></p>
            <p className="text-suave">reps válidas</p>
            {media !== null && <p className="mt-3 text-2xl font-bold">Técnica {media}/100</p>}
          </div>
          <div className="card">
            <p className="text-sm text-suave">{principal || detalle ? "Lo que más puedes mejorar" : l.total ? "Sin errores repetidos" : "No se ha contado ninguna repetición"}</p>
            <p className="text-2xl font-extrabold">{principal ? `${MENSAJE[principal]} (${l.errores[principal]}×)` : detalle ? detalle : l.total ? "Buena serie" : "Prueba a alejarte un poco más"}</p>
          </div>
          {grabadas.length > 0 && <button className="btn-1 w-full" onClick={guardarReferencia}>Guardar {grabadas.length} en la referencia</button>}
          <button className={grabadas.length ? "btn-2 w-full" : "btn-1 w-full"} onClick={() => arrancar(camara, true)}>Repetir</button>
          <Link href={volver} className="btn-2 w-full">Volver</Link>
        </div>
      )}
    </main>
  );
}
