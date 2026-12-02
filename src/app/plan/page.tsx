"use client";
import Link from "next/link";
import { useState } from "react";
import { generarPlan, useApp } from "@/components/AppProvider";
import { Aviso, Pagina, SinPlan, SoloPremium } from "@/components/ui";
import { exerciseById, gym, machineById } from "@/lib/seed";

export default function PlanPage() {
  return <SoloPremium titulo="Plan con IA"><Contenido /></SoloPremium>;
}

function Contenido() {
  const { plan, user, actualizar } = useApp()!;
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState("");
  if (!plan) return <Pagina titulo="Plan con IA"><SinPlan /></Pagina>;
  async function regenerar() {
    setGenerando(true);
    setError("");
    try {
      const nuevo = await generarPlan(user);
      actualizar((x) => ({ planes: { ...x.planes, [user.id]: nuevo }, sesiones: { ...x.sesiones, [user.id]: { dia: 0, idx: 0 } } }));
    } catch (e) { setError((e as Error).message); }
    setGenerando(false);
  }
  return (
    <Pagina titulo="Plan con IA" sub={plan.origen === "ia" ? `Generado con IA para ${gym.nombre}` : `Plan base de ${gym.nombre}`}>
      {error && <Aviso tono="error">{error}</Aviso>}
      {plan.dias.map((d, i) => (
        <section key={i} className="card">
          <h2 className="text-lg font-bold">{d.nombre}</h2>
          <p className="text-sm text-suave">{d.foco}</p>
          <ul className="mt-3 divide-y divide-linea">
            {d.ejercicios.map((e) => (
              <li key={e.exerciseId}>
                <Link href={`/entrenamientos/${e.exerciseId}`} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span>
                    <span className="font-semibold">{exerciseById.get(e.exerciseId)!.nombre}</span>
                    <span className="block text-sm text-suave">{e.machineId ? machineById.get(e.machineId)!.nombre : "Sin máquina"}</span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">{e.series} × {e.reps}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <button className="btn-2 w-full" disabled={generando} onClick={regenerar}>{generando ? "Generando, hasta un minuto…" : "Generar de nuevo con IA"}</button>
    </Pagina>
  );
}
