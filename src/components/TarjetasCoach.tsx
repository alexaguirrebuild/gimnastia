"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { EQUIPO, type Derivar, type EjercicioSugerido } from "@/lib/coach";
import { ANIMACIONES } from "@/lib/figura";
import { exerciseById, gym, machineById } from "@/lib/seed";
import { euros, productoById, type Producto } from "@/lib/tienda";
import type { Comida } from "@/lib/types";
import { Icon } from "./icons";
import { Silueta } from "./Silueta";

const Vitrina = dynamic(() => import("./MaquinaVitrina"), { ssr: false, loading: () => <div className="size-full animate-pulse bg-panel-2" /> });

const zonaDe = (machineId: string) => { const m = machineById.get(machineId)!; return gym.zonas.find((z) => z.id === m.zona)!; };
const retardo = (i: number) => ({ animationDelay: `${i * 110}ms` });

/** La máquina real de la sala, en 3D, con dónde está y cómo se usa. */
export function TarjetaMaquina({ id, vivo, i }: { id: string; vivo: boolean; i: number }) {
  const m = machineById.get(id)!;
  const zona = zonaDe(id);
  const ex = exerciseById.get(m.ejercicios[0]);
  return (
    <article className="entra overflow-hidden rounded-2xl bg-panel shadow-[0_16px_32px_-20px_rgba(0,0,0,0.95)]" style={retardo(i)}>
      <div className="relative aspect-[4/3] w-full">
        {vivo ? <Vitrina m={m} /> : <div className="grid size-full place-items-center bg-panel-2"><Icon n="centro" className="size-16 text-suave" /></div>}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-12">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-white/90"><span className="size-2.5 rounded-full" style={{ background: zona.color }} />Zona {zona.nombre.toLowerCase()}</span>
          <h3 className="titular mt-1 text-4xl text-white">{m.nombre}</h3>
        </div>
        {vivo && <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white/85">Gira con el dedo</span>}
      </div>
      {ex && (
        <div className="p-4">
          <ol className="space-y-2.5">
            {ex.pasos.map((p, n) => (
              <li key={p} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-acento font-display text-base font-extrabold text-suelo">{n + 1}</span><span className="pt-0.5">{p}</span></li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-suave">Evita: {ex.errores.join(" · ").toLowerCase()}</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link href={`/mapa?m=${m.id}`} className="btn-2"><Icon n="ubicacion" className="size-5" />Dónde está</Link>
            <Link href={`/entrenamientos/${ex.id}`} className="btn-2"><Icon n="play" className="size-5" />Verlo hecho</Link>
          </div>
        </div>
      )}
    </article>
  );
}

export function TarjetaEjercicios({ lista, i }: { lista: EjercicioSugerido[]; i: number }) {
  return (
    <section className="entra card" style={retardo(i)}>
      <h3 className="titular text-2xl">Haz esto</h3>
      <ul className="mt-3 divide-y divide-linea">
        {lista.map((e) => {
          const ex = exerciseById.get(e.exerciseId);
          if (!ex) return null;
          const zona = ex.machineId ? zonaDe(ex.machineId) : null;
          return (
            <li key={e.exerciseId}>
              <Link href={`/entrenamientos/${ex.id}`} className="flex min-h-16 items-center gap-3 py-2.5 active:opacity-70">
                <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] bg-panel-2" style={{ borderColor: zona?.color ?? "#34363e" }}>
                  {ANIMACIONES[ex.id] && <Silueta postura={ANIMACIONES[ex.id].b} className="h-8 max-w-9 text-texto" />}
                </span>
                <span className="min-w-0 flex-1"><span className="block font-semibold leading-tight">{ex.nombre}</span><span className="block truncate text-sm text-suave">{ex.machineId ? machineById.get(ex.machineId)!.nombre : "Sin máquina"}</span></span>
                <span className="shrink-0 font-display text-xl font-extrabold tabular-nums">{e.series}×{e.reps}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function TarjetaComida({ c, i }: { c: Comida; i: number }) {
  return (
    <section className="entra card" style={retardo(i)}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="titular text-2xl">{c.nombre}</h3>
        <span className="shrink-0 font-display text-xl font-extrabold tabular-nums">{c.kcal} kcal</span>
      </div>
      <p className="mt-1 text-lg font-semibold">{c.plato}</p>
      <ul className="mt-3 flex flex-wrap gap-2">{c.ingredientes.map((x) => <li key={x} className="rounded-full bg-panel-2 px-3 py-1.5 text-sm">{x}</li>)}</ul>
      <Link href="/nutricion" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-acento">Ver el menú del día</Link>
    </section>
  );
}

/** Dibujo del producto de la barra del gimnasio. */
function Envase({ p }: { p: Producto }) {
  const c = p.color;
  const f = {
    batido: <><path d="M22 14h36l-4 52a6 6 0 0 1-6 5H32a6 6 0 0 1-6-5z" fill={c} /><rect x="19" y="8" width="42" height="9" rx="3" fill="#2b2d34" /><rect x="27" y="30" width="26" height="18" rx="2" fill="#fff" opacity=".9" /><path d="M31 37h18M31 42h12" stroke={c} strokeWidth="3" strokeLinecap="round" /></>,
    barrita: <><rect x="8" y="30" width="64" height="22" rx="5" fill={c} transform="rotate(-12 40 41)" /><rect x="26" y="34" width="26" height="12" rx="2" fill="#fff" opacity=".9" transform="rotate(-12 40 41)" /></>,
    botella: <><rect x="30" y="6" width="20" height="8" rx="2" fill="#2b2d34" /><path d="M28 18h24l3 8v40a5 5 0 0 1-5 5H30a5 5 0 0 1-5-5V26z" fill={c} /><rect x="28" y="36" width="24" height="16" fill="#fff" opacity=".9" /></>,
    bol: <><ellipse cx="40" cy="36" rx="30" ry="8" fill="#e9dcc2" /><path d="M10 36h60c0 17-13 30-30 30S10 53 10 36z" fill={c} /><circle cx="30" cy="33" r="5" fill="#f6e7a8" /><circle cx="44" cy="31" r="5" fill="#f6e7a8" /></>,
    banda: <><ellipse cx="40" cy="40" rx="28" ry="18" fill="none" stroke={c} strokeWidth="9" /></>,
  }[p.forma];
  return <svg viewBox="0 0 80 80" className="size-20" aria-hidden>{f}</svg>;
}

export function TarjetaProducto({ id, alergias, i }: { id: string; alergias: string[]; i: number }) {
  const p = productoById.get(id);
  const [apartado, setApartado] = useState(false);
  if (!p) return null;
  const sinLacteos = alergias.includes("lácteos") && !p.contiene.includes("lácteos") && p.kcal !== null;
  return (
    <section className="entra card" style={retardo(i)}>
      <p className="flex items-center gap-2 text-sm font-semibold text-suave"><Icon n="tienda" className="size-5" />En la barra del gimnasio</p>
      <div className="mt-3 flex items-center gap-4">
        <div className="grid size-24 shrink-0 place-items-center rounded-2xl bg-panel-2"><Envase p={p} /></div>
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-tight">{p.nombre}</h3>
          <p className="text-sm text-suave">{p.detalle}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-2xl font-extrabold">{euros(p.precio)}</span>
            {p.proteina ? <span className="text-sm text-suave">{p.proteina} g proteína</span> : null}
          </p>
          {sinLacteos && <span className="mt-1.5 inline-flex rounded-full bg-verde/20 px-2.5 py-1 text-xs font-bold text-[#6fe3a3]">Sin lácteos, como en tu perfil</span>}
        </div>
      </div>
      <button className={`${apartado ? "btn-2" : "btn-1"} mt-4 w-full`} onClick={() => setApartado(true)} disabled={apartado} aria-live="polite">
        {apartado ? <><Icon n="check" className="size-5" />Apartado: recógelo en recepción</> : "Apártamelo para la salida"}
      </button>
    </section>
  );
}

/** El paso a una persona: entrenador del centro o fisio de una clínica colaboradora. */
export function TarjetaDerivar({ tipo, i }: { tipo: Derivar; i: number }) {
  const q = EQUIPO[tipo];
  const [hueco, setHueco] = useState<string>(q.huecos[0]);
  const [hecho, setHecho] = useState(false);
  const iniciales = tipo === "entrenador" ? "DO" : "CF";
  return (
    <section className={`entra rounded-2xl p-4 ${tipo === "fisio" ? "bg-[#14213f]" : "bg-[#2a2208]"}`} style={retardo(i)}>
      <div className="flex items-center gap-3">
        <span className="grid size-14 shrink-0 place-items-center rounded-full border-4 font-display text-xl font-extrabold" style={{ borderColor: tipo === "fisio" ? "#3b6cf0" : "#ff5a1f" }}>{iniciales}</span>
        <div className="min-w-0"><p className="text-lg font-bold leading-tight">{q.nombre}</p><p className="text-sm text-white/75">{q.rol}</p></div>
      </div>
      <p className="titular mt-4 text-3xl">{q.oferta}</p>
      <p className="text-sm text-white/75">{q.nota}</p>
      {hecho ? (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-black/30 p-3 font-semibold"><Icon n="check" className="size-5 text-bien" />Reservado {hueco.toLowerCase()}. {tipo === "entrenador" ? "David ya tiene tu pregunta." : "Te llegará la confirmación de la clínica."}</p>
      ) : (
        <>
          <div className="mt-4 flex gap-2" role="radiogroup" aria-label="Elige hueco">
            {q.huecos.map((h) => <button key={h} role="radio" aria-checked={h === hueco} onClick={() => setHueco(h)} className={`min-h-11 flex-1 rounded-xl px-2 text-sm font-semibold transition-colors ${h === hueco ? "bg-white text-suelo" : "bg-black/30 text-white"}`}>{h}</button>)}
          </div>
          <button className="btn-1 mt-3 w-full" onClick={() => setHecho(true)}>Reservar {hueco.toLowerCase()}</button>
        </>
      )}
      {tipo === "fisio" && <p className="mt-3 text-xs text-white/65">Centro sanitario autorizado. Tus datos de salud no se comparten sin tu permiso.</p>}
    </section>
  );
}
