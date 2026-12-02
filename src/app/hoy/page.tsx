"use client";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { FichaEjercicio } from "@/components/FichaEjercicio";
import { RestTimer } from "@/components/RestTimer";
import { Pagina, SinPlan, SoloPremium } from "@/components/ui";
import { exerciseById, machineById } from "@/lib/seed";
import type { PlanEjercicio, WorkoutLog } from "@/lib/types";

const esHoy = (t: number) => new Date(t).toDateString() === new Date().toDateString();

export default function HoyPage() {
  return <SoloPremium titulo="Entreno guiado"><Contenido /></SoloPremium>;
}

function Contenido() {
  const { user, plan, sesion, setSesion, d } = useApp()!;
  if (!plan) return <Pagina titulo="Entreno guiado"><SinPlan /></Pagina>;
  const logs = d.logs.filter((l) => l.userId === user.id);

  const nDia = Math.min(sesion.dia, plan.dias.length - 1);
  const dia = plan.dias[nDia];
  const hechas = (id: string) => logs.filter((l) => l.exerciseId === id && l.dia === nDia && esHoy(l.fecha));
  const total = dia.ejercicios.reduce((s, e) => s + e.series, 0);
  const completadas = dia.ejercicios.reduce((s, e) => s + Math.min(e.series, hechas(e.exerciseId).length), 0);
  const fin = sesion.idx >= dia.ejercicios.length;

  return (
    <Pagina titulo={dia.nombre} corto="Entreno guiado" sub={`${dia.foco} · ${completadas} de ${total} series`}>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {plan.dias.map((d, i) => <button key={i} aria-pressed={i === nDia} className={`${i === nDia ? "chip-on" : "chip"} shrink-0`} onClick={() => setSesion({ ...sesion, dia: i, idx: 0 })}>Día {i + 1}</button>)}
      </div>
      <div className="flex gap-1.5" role="group" aria-label="Ejercicios del día">
        {dia.ejercicios.map((e, i) => (
          <button key={i} aria-label={`Ejercicio ${i + 1}: ${exerciseById.get(e.exerciseId)!.nombre}`} aria-current={i === sesion.idx ? "step" : undefined} className="flex h-11 flex-1 items-center" onClick={() => setSesion({ ...sesion, idx: i })}>
            <span className={`h-2 w-full rounded-full transition-colors ${i === sesion.idx ? "bg-acento" : hechas(e.exerciseId).length >= e.series ? "bg-bien" : "bg-panel-2"}`} />
          </button>
        ))}
      </div>
      {fin ? (
        <div className="card entra space-y-3 text-center">
          <p className="text-3xl font-extrabold">Sesión terminada</p>
          <p className="text-suave">Has registrado {completadas} de {total} series.</p>
          <button className="btn-1 w-full" onClick={() => setSesion({ dia: (nDia + 1) % plan.dias.length, idx: 0 })}>Preparar el siguiente día</button>
          <button className="btn-2 w-full" onClick={() => setSesion({ ...sesion, idx: 0 })}>Repasar la sesión</button>
        </div>
      ) : (
        <Ejercicio key={`${nDia}-${sesion.idx}-${dia.ejercicios[sesion.idx].exerciseId}`} e={dia.ejercicios[sesion.idx]} dia={nDia} hechas={hechas(dia.ejercicios[sesion.idx].exerciseId)} logs={logs} ultimo={sesion.idx === dia.ejercicios.length - 1} />
      )}
    </Pagina>
  );
}

function Ejercicio({ e, dia, hechas, logs, ultimo }: { e: PlanEjercicio; dia: number; hechas: WorkoutLog[]; logs: WorkoutLog[]; ultimo: boolean }) {
  const { user, actualizar, sesion, setSesion } = useApp()!;
  const ex = exerciseById.get(e.exerciseId)!;
  const m = e.machineId ? machineById.get(e.machineId) : undefined;
  const unidad = /min/.test(e.reps) ? "Minutos" : /s$/.test(e.reps) ? "Segundos" : "Reps";
  const conPeso = !!e.machineId && unidad === "Reps";
  const anterior = logs.find((l) => l.exerciseId === e.exerciseId);
  const [peso, setPeso] = useState(String(anterior?.peso ?? ""));
  const [reps, setReps] = useState(String(anterior?.reps ?? parseInt(e.reps)));
  const [descanso, setDescanso] = useState(0);
  const finDescanso = useCallback(() => setDescanso(0), []);

  function registrar(ev: React.FormEvent) {
    ev.preventDefault();
    const fecha = Date.now();
    const log: WorkoutLog = { id: fecha, userId: user.id, exerciseId: e.exerciseId, dia, peso: conPeso ? Number(peso) || 0 : 0, reps: Number(reps), fecha };
    actualizar((x) => ({ logs: [log, ...x.logs].slice(0, 1000) }));
    if (hechas.length + 1 < e.series) setDescanso(e.descansoSeg);
  }

  return (
    <div className="entra space-y-4">
      <section className="card space-y-3">
        <h2 className="text-2xl font-extrabold">{ex.nombre}</h2>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {[["Series", e.series], ["Repeticiones", e.reps], ["Descanso", e.descansoSeg ? `${e.descansoSeg} s` : "—"]].map(([k, v]) => <div key={k} className="rounded-xl bg-panel-2 py-2"><dd className="text-xl font-bold tabular-nums">{v}</dd><dt className="text-xs text-suave">{k}</dt></div>)}
        </dl>
        {m ? (
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">{m.nombre}</p>
            <Link href={`/mapa?m=${m.id}`} className="btn-2 shrink-0">¿Dónde está?</Link>
          </div>
        ) : <p className="text-suave">No necesita máquina: usa la zona funcional.</p>}
      </section>

      {descanso > 0 && <RestTimer segundos={descanso} onFin={finDescanso} />}

      <form onSubmit={registrar} className="card space-y-3">
        <p className="font-bold">{hechas.length >= e.series ? "Todas las series hechas" : `Serie ${hechas.length + 1} de ${e.series}`}</p>
        {hechas.length > 0 && <ul className="flex flex-wrap gap-2 text-sm">{[...hechas].reverse().map((l) => <li key={l.id} className="rounded-full bg-panel-2 px-3 py-1 tabular-nums">{conPeso ? `${l.peso} kg × ` : ""}{l.reps}{unidad === "Reps" ? "" : unidad === "Minutos" ? " min" : " s"}</li>)}</ul>}
        <div className="flex gap-3">
          {conPeso && <label className="flex-1 text-sm text-suave">Peso (kg)<input className="campo mt-1 text-xl font-bold" type="number" inputMode="decimal" step="0.5" min="0" max="1000" value={peso} onChange={(x) => setPeso(x.target.value)} /></label>}
          <label className="flex-1 text-sm text-suave">{unidad}<input className="campo mt-1 text-xl font-bold" type="number" inputMode="numeric" required min="1" max="3600" value={reps} onChange={(x) => setReps(x.target.value)} /></label>
        </div>
        <button className="btn-1 w-full">Registrar serie</button>
      </form>

      {ex.analisis && <Link href={`/tecnica/${ex.id}`} className="btn-2 w-full border-acento text-acento">Analizar mi técnica</Link>}
      <FichaEjercicio ex={ex} />
      <div className="flex gap-3">
        <button className="btn-2" disabled={!sesion.idx} onClick={() => setSesion({ ...sesion, idx: sesion.idx - 1 })}>Anterior</button>
        <button className="btn-1 flex-1" onClick={() => { setSesion({ ...sesion, idx: sesion.idx + 1 }); window.scrollTo(0, 0); }}>{ultimo ? "Terminar sesión" : "Siguiente ejercicio"}</button>
      </div>
    </div>
  );
}
