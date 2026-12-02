"use client";
import Link from "next/link";
import { useState } from "react";
import { ANIMACIONES } from "@/lib/figura";
import { gym } from "@/lib/seed";
import { useApp } from "./AppProvider";
import { Icon } from "./icons";
import { Cabecera } from "./Nav";
import { IA, NORMALES, type Seccion } from "./secciones";
import { Silueta } from "./Silueta";

function Banner({ premium }: { premium: boolean }) {
  const [i, setI] = useState(0);
  const slides = [
    premium
      ? { t: "Tu plan Premium está activo", d: "Empieza tu entreno guiado de hoy.", cta: "Entrenar", href: "/hoy", fondo: "from-[#7a1f00] to-[#ff5a1f]", id: "press-hombro" }
      : { t: "Entrena con IA", d: "Plan, nutrición y técnica a tu medida.", cta: "Activar Premium", href: "/configuracion", fondo: "from-[#7a1f00] to-[#ff5a1f]", id: "press-hombro" },
    { t: "Entra sin moverte", d: `Recorre ${gym.nombre} en 3D.`, cta: "Ver el gimnasio", href: "/mapa", fondo: "from-[#062f3d] to-[#1687a8]", id: "remo-trx" },
  ];
  return (
    <section aria-label="Destacados">
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 [scrollbar-width:none]" onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {slides.map((s) => (
          <Link key={s.t} href={s.href} className={`relative flex aspect-[16/9] w-full shrink-0 snap-center flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-r ${s.fondo} p-5`}>
            <Silueta postura={ANIMACIONES[s.id].b} className="absolute -right-2 -bottom-6 h-[112%] max-w-[55%] text-black opacity-35" />
            <span className="relative max-w-[65%]"><span className="block text-2xl leading-tight font-extrabold text-white">{s.t}</span><span className="mt-1 block text-white/90">{s.d}</span></span>
            <span className="relative self-start rounded-full bg-black px-5 py-2 font-semibold text-white">{s.cta}</span>
          </Link>
        ))}
      </div>
      <div className="mt-2.5 flex justify-center gap-3" aria-hidden>{slides.map((s, n) => <span key={s.t} className={`size-2 rounded-full transition-colors ${n === i ? "bg-texto" : "bg-linea"}`} />)}</div>
    </section>
  );
}

function Tile({ s, bloqueada, der, ancho }: { s: Seccion; bloqueada: boolean; der: boolean; ancho?: boolean }) {
  const [id, f] = s.figura;
  return (
    <Link href={s.href} aria-label={bloqueada ? `${s.titulo} (Premium, bloqueado)` : s.titulo} className={`relative flex flex-col ${ancho ? "col-span-2 aspect-[8/3]" : "aspect-[4/3]"} justify-end overflow-hidden rounded-2xl transition-transform duration-150 ease-salida active:scale-[0.97] ${der ? "border-l-[6px]" : "border-r-[6px]"} ${bloqueada ? "border-linea bg-[#1b1b1e] text-[#8f8f98]" : "border-acento bg-gradient-to-b from-[#3b3d45] to-[#141417] text-white"}`}>
      <Silueta postura={ANIMACIONES[id][f]} className={`absolute inset-x-3 top-2 mx-auto h-[92%] max-w-[85%] text-white ${bloqueada ? "opacity-5" : "opacity-15"}`} />
      <Icon n={bloqueada ? "candado" : s.icono} className="relative mx-auto mb-1 size-13" />
      <span className="relative px-3.5 pb-3 text-lg leading-tight font-semibold">{s.titulo}</span>
    </Link>
  );
}

export function Panel() {
  const premium = useApp()?.d.premium ?? false;
  return (
    <>
      <Cabecera titulo="Inicio" />
      <main className="mx-auto max-w-lg space-y-6 px-4 pb-28">
        <h1 className="sr-only">{gym.nombre}</h1>
        <Banner premium={premium} />
        <section aria-label="Servicios del gimnasio" className="grid grid-cols-2 gap-3.5">{NORMALES.map((s, i) => <Tile key={s.href} s={s} bloqueada={false} der={i % 2 === 1} />)}</section>
        <section>
          <h2 className="mb-3 flex items-center justify-between text-xl font-bold">Premium con IA{!premium && <Link href="/configuracion" className="rounded-full border border-linea px-3 py-1.5 text-sm font-semibold text-suave">Activar</Link>}</h2>
          <div className="grid grid-cols-2 gap-3.5">{IA.map((s, i) => <Tile key={s.href} s={s} bloqueada={!premium} der={i % 2 === 1} ancho={i === IA.length - 1 && i % 2 === 0} />)}</div>
        </section>
      </main>
    </>
  );
}
