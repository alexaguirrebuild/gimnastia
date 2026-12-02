"use client";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Aviso, Cargando, Pagina, SinPlan } from "@/components/ui";
import { exerciseById, gym, machineById } from "@/lib/seed";
import type { Nutricion } from "@/lib/types";

export default function PlanPage() {
  const { plan, planListo } = useApp();
  const [tab, setTab] = useState<"Entrenamiento" | "Nutrición">("Entrenamiento");
  if (!planListo) return <Pagina titulo="Tu plan"><Cargando /></Pagina>;
  if (!plan) return <Pagina titulo="Tu plan"><SinPlan /></Pagina>;
  return (
    <Pagina titulo="Tu plan" sub={plan.origen === "ia" ? `Generado con IA para ${gym.nombre}` : `Plan base de ${gym.nombre}`}>
      <div className="flex gap-2">
        {(["Entrenamiento", "Nutrición"] as const).map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)} className={`${t === tab ? "chip-on" : "chip"} flex-1 justify-center`}>{t}</button>)}
      </div>
      <div key={tab} className="entra space-y-4">
        {tab === "Nutrición" ? <NutricionView n={plan.nutricion} /> : plan.dias.map((d, i) => (
          <section key={i} className="card">
            <h2 className="text-lg font-bold">{d.nombre}</h2>
            <p className="text-sm text-suave">{d.foco}</p>
            <ul className="mt-3 divide-y divide-linea">
              {d.ejercicios.map((e) => (
                <li key={e.exerciseId} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span>
                    <span className="font-semibold">{exerciseById.get(e.exerciseId)!.nombre}</span>
                    <span className="block text-sm text-suave">{e.machineId ? machineById.get(e.machineId)!.nombre : "Sin máquina"}</span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">{e.series} × {e.reps}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Pagina>
  );
}

function NutricionView({ n }: { n: Nutricion }) {
  const aviso = <Aviso>Información orientativa. No sustituye el consejo de un nutricionista ni de un médico.</Aviso>;
  if (n.bloqueado) return (
    <>
      <section className="card space-y-3">
        <h2 className="text-lg font-bold">Mejor con un profesional</h2>
        <p className="text-suave">No te damos calorías ni menús porque tu caso merece una valoración individual:</p>
        <ul className="list-disc space-y-1 pl-5">{n.motivos.map((m) => <li key={m}>{m}</li>)}</ul>
        <p className="text-suave">Consulta con tu médico o con un nutricionista titulado. En recepción pueden orientarte.</p>
      </section>
      {aviso}
    </>
  );
  return (
    <>
      {aviso}
      <section className="card">
        <p className="text-4xl font-extrabold tabular-nums">{n.kcal} <span className="text-lg text-suave">kcal al día</span></p>
        <p className="text-sm text-suave">Mantenimiento estimado: {n.mantenimiento} kcal</p>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          {([["Proteína", n.proteina], ["Carbohidratos", n.carbos], ["Grasa", n.grasa]] as const).map(([k, v]) => <div key={k} className="rounded-xl bg-panel-2 px-1 py-3"><dd className="text-xl font-bold tabular-nums">{v} g</dd><dt className="text-xs text-suave">{k}</dt></div>)}
        </dl>
      </section>
      {n.menu.length === 0 ? <Aviso>No hemos encontrado un menú seguro con tus alergias. Pide uno a un nutricionista.</Aviso> : <>
        <section className="card">
          <h2 className="text-lg font-bold">Menú de ejemplo</h2>
          <ul className="mt-2 divide-y divide-linea">
            {n.menu.map((c) => (
              <li key={c.nombre} className="py-3">
                <p className="flex justify-between gap-3 text-sm text-suave"><span>{c.nombre}</span><span className="tabular-nums">{c.kcal} kcal</span></p>
                <p className="font-semibold">{c.plato}</p>
                <p className="text-sm text-suave">{c.ingredientes.join(", ")}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2 className="text-lg font-bold">Lista de la compra</h2>
          <ul className="mt-2 grid gap-1.5">{n.compra.map((c, i) => <li key={i}><label className="flex min-h-8 items-center gap-3"><input type="checkbox" className="size-5 accent-disco" />{c}</label></li>)}</ul>
        </section>
      </>}
    </>
  );
}
