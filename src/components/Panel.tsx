"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { exerciseById, gym, machineById } from "@/lib/seed";
import { useApp } from "./AppProvider";
import { Icon, type Icono } from "./icons";
import { Cabecera } from "./Nav";

const Vitrina = dynamic(() => import("./MaquinaVitrina"), { ssr: false, loading: () => <div className="size-full animate-pulse bg-panel-2" /> });

// Demo: semana del socio dentro de sus 12 primeras (los 3 meses en los que se decide si se queda).
const SEMANA: Record<string, number> = { lucia: 3, marcos: 9, socio: 1 };
const RAPIDAS = ["¿Qué hago hoy?", "¿Qué como después de entrenar?", "Me molesta la rodilla en la sentadilla"];

const GIMNASIO: [href: string, titulo: string, detalle: string, icono: Icono, color: string][] = [
  ["/mapa", "La sala en 3D", "Encuentra cada máquina", "centro", "#3b6cf0"],
  ["/reservas", "Reservar clase", "Hoy hay 5 clases", "reserva", "#17a65c"],
  ["/plan", "Mi plan", "Hecho con las máquinas de aquí", "plan", "#f2b400"],
  ["/nutricion", "Nutrición", "Menú del día y la compra", "nutricion", "#e0321f"],
  ["/tecnica", "Técnica con cámara", "Te corrige la sentadilla en vivo", "camara", "#3b6cf0"],
  ["/entrenamientos", "Ejercicios", "Cómo se hace cada uno", "pesas", "#17a65c"],
  ["/entrenamientos?casa=1", "En casa", "Sin máquinas", "casa", "#f2b400"],
  ["/salud", "Salud y reloj", "Pasos, pulso y sueño", "salud", "#e0321f"],
];

export function Panel() {
  const app = useApp();
  if (!app) return <><Cabecera titulo={gym.nombre} /><main className="mx-auto max-w-lg px-4"><div className="mt-4 h-96 animate-pulse rounded-3xl bg-panel" /></main></>;
  const { user, plan, sesion } = app;
  const semana = SEMANA[user.id] ?? 1;
  const dia = plan?.dias[Math.min(sesion.dia, plan.dias.length - 1)];
  const conMaquina = dia?.ejercicios.map((e) => e.machineId && machineById.get(e.machineId)).filter((m) => !!m) ?? [];
  const maquina = conMaquina.find((m) => m.tipo !== "mancuernas") ?? conMaquina[0] ?? machineById.get("prensa")!;
  const primero = dia?.ejercicios.find((e) => e.machineId === maquina.id);
  const zona = gym.zonas.find((z) => z.id === maquina.zona)!;

  return (
    <>
      <Cabecera titulo={gym.nombre} />
      <main className="mx-auto max-w-lg px-4 pb-32">
        <h1 className="titular entra pt-3 text-6xl">Hola, {user.nombre}</h1>

        <section aria-label="Tus primeras 12 semanas" className="entra mt-3" style={{ animationDelay: "60ms" }}>
          <p className="flex items-baseline justify-between text-sm font-semibold text-suave"><span>Semana <span className="font-display text-xl font-extrabold text-texto">{semana}</span> de 12</span><span>Objetivo: que entrenar sea costumbre</span></p>
          <ol className="mt-2 grid grid-cols-12 gap-1" aria-hidden>
            {Array.from({ length: 12 }, (_, i) => <li key={i} className={`h-2.5 rounded-full ${i < semana - 1 ? "bg-acento" : i === semana - 1 ? "bg-acento/60" : "bg-panel-2"}`} />)}
          </ol>
        </section>

        {dia && (
          <section aria-label="Tu sesión de hoy" className="entra relative mt-5 overflow-hidden rounded-3xl bg-panel shadow-[0_20px_40px_-24px_rgba(0,0,0,1)]" style={{ animationDelay: "120ms" }}>
            <div className="aspect-[1/1] w-full pt-16"><Vitrina m={maquina} /></div>
            <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/75 to-transparent p-4 pb-10">
              <p className="text-sm font-semibold text-white/80">Hoy · {dia.ejercicios.length} ejercicios · {user.minutos} min</p>
              <h2 className="titular mt-1 text-4xl text-white">{dia.nombre}</h2>
            </div>
            <div className="relative -mt-14 bg-gradient-to-t from-panel via-panel to-transparent p-4 pt-10">
              <p className="flex items-center gap-2 text-sm text-suave"><span className="size-2.5 rounded-full" style={{ background: zona.color }} />Empiezas en la {maquina.nombre.toLowerCase()}, zona {zona.nombre.toLowerCase()}</p>
              {primero && <p className="mt-0.5 font-semibold">{exerciseById.get(primero.exerciseId)?.nombre} · {primero.series}×{primero.reps}</p>}
              <div className="mt-3 grid grid-cols-[1fr_auto] gap-2.5">
                <Link href="/hoy" className="btn-1 text-lg"><Icon n="play" className="size-5" />Empezar</Link>
                <Link href={`/mapa?m=${maquina.id}`} className="btn-2" aria-label="Dónde está la máquina"><Icon n="ubicacion" className="size-5" /></Link>
              </div>
            </div>
          </section>
        )}

        <section aria-label="Coach" className="entra mt-5" style={{ animationDelay: "180ms" }}>
          <Link href="/coach" className="flex min-h-14 items-center gap-3 rounded-2xl border border-linea bg-panel px-4 text-suave transition-transform duration-150 ease-salida active:scale-[0.98]">
            <Icon n="coach" className="size-6 text-acento" />Pregúntale al coach…
          </Link>
          <ul className="-mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {RAPIDAS.map((q) => <li key={q} className="shrink-0"><Link href={`/coach?q=${encodeURIComponent(q)}`} className="chip bg-panel-2">{q}</Link></li>)}
          </ul>
        </section>

        <section aria-label="Mensaje de tu entrenador" className="entra mt-5 flex gap-3 rounded-2xl bg-[#2a2208] p-4" style={{ animationDelay: "240ms" }}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full border-4 border-acento font-display text-lg font-extrabold">DO</span>
          <div>
            <p className="text-sm font-semibold text-white/75">David, tu entrenador</p>
            <p className="mt-0.5 leading-snug">«{user.nombre}, el jueves a las 19:15 te reviso la sentadilla. Si algo te molesta antes, pregúntale al coach y me llega.»</p>
          </div>
        </section>

        <section aria-labelledby="t-gym" className="mt-8">
          <h2 id="t-gym" className="titular text-3xl">Tu gimnasio</h2>
          <ul className="mt-2 divide-y divide-linea">
            {GIMNASIO.map(([href, titulo, detalle, icono, color]) => (
              <li key={href}>
                <Link href={href} className="flex min-h-16 items-center gap-3.5 py-2 active:opacity-70">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border-[3px]" style={{ borderColor: color }}><Icon n={icono} className="size-5" /></span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{titulo}</span><span className="block text-sm text-suave">{detalle}</span></span>
                  <Icon n="enviar" className="size-5 text-suave" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
