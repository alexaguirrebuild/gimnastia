"use client";
import Link from "next/link";
import { useState } from "react";
import { ANIMACIONES } from "@/lib/figura";
import { exercises, machineById } from "@/lib/seed";
import type { Musculo } from "@/lib/types";
import { Silueta } from "./Silueta";
import { Pagina } from "./ui";

export function ListaEjercicios({ casa }: { casa: boolean }) {
  const [filtro, setFiltro] = useState<Musculo | null>(null);
  const base = exercises.filter((e) => !casa || !e.machineId);
  const musculos = [...new Set(base.flatMap((e) => e.musculos))];
  const visibles = base.filter((e) => !filtro || e.musculos.includes(filtro));
  return (
    <Pagina titulo={casa ? "Home Fitness" : "Entrenamientos"} sub={casa ? "Sin máquinas, para hacer en casa." : undefined}>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button aria-pressed={!filtro} className={`${filtro ? "chip" : "chip-on"} shrink-0`} onClick={() => setFiltro(null)}>Todos</button>
        {musculos.map((m) => <button key={m} aria-pressed={m === filtro} className={`${m === filtro ? "chip-on" : "chip"} shrink-0 capitalize`} onClick={() => setFiltro(m)}>{m}</button>)}
      </div>
      <ul className="grid grid-cols-2 gap-3 [&>li]:min-w-0">
        {visibles.map((e) => (
          <li key={e.id}>
            <Link href={`/entrenamientos/${e.id}`} className="card flex h-full min-w-0 flex-col gap-2 overflow-hidden transition-transform duration-150 ease-salida active:scale-[0.97]">
              <Silueta postura={ANIMACIONES[e.id].b} className="mx-auto h-28 text-acento" />
              <span className="font-semibold">{e.nombre}</span>
              <span className="mt-auto text-sm text-suave">{e.machineId ? machineById.get(e.machineId)!.nombre : "Sin máquina"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Pagina>
  );
}
