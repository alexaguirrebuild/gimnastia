"use client";
import { exerciseById, machineById } from "@/lib/seed";
import { alternativa } from "@/lib/plan";
import type { Machine } from "@/lib/types";
import { useApp } from "./AppProvider";

export const ocupadaPorOtro = (m: Machine | undefined, userId?: string) => m?.estado === "ocupada" && m.ocupadaPor !== userId;

export function Estado({ m, userId }: { m: Machine; userId?: string }) {
  const otro = ocupadaPorOtro(m, userId);
  const min = m.ocupadaDesde ? Math.floor((Date.now() - m.ocupadaDesde) / 60_000) : 0;
  return (
    <span className={`inline-flex items-center gap-2 font-bold ${otro ? "text-ocupada" : "text-libre"}`}>
      <span className="size-3 rounded-full bg-current" aria-hidden />
      {m.estado === "libre" ? "Libre" : otro ? `Ocupada${min ? ` desde hace ${min} min` : ""}` : "La tienes tú"}
    </span>
  );
}

/** Banner con la alternativa cuando otra persona ocupa la máquina. */
export function Ocupada({ exerciseId, enElPlan, onCambiar }: { exerciseId: string; enElPlan: string[]; onCambiar: (a: { exerciseId: string; machineId: string | null }) => void }) {
  const { machines, user } = useApp();
  const alt = user && alternativa(exerciseId, machines, user, enElPlan);
  return (
    <div role="alert" className="entra space-y-3 rounded-2xl bg-ocupada p-4 text-suelo">
      <p className="text-lg font-extrabold">Esta máquina está ocupada</p>
      {alt ? <>
        <p>Alternativa libre ahora: <strong>{exerciseById.get(alt.exerciseId)!.nombre}</strong>{alt.machineId ? ` en ${machineById.get(alt.machineId)!.nombre}` : ", sin máquina"}.</p>
        <button className="btn w-full bg-suelo text-texto" onClick={() => onCambiar(alt)}>Cambiar a esta</button>
      </> : <p>No hay una alternativa libre ahora mismo. Puedes adelantar el siguiente ejercicio.</p>}
    </div>
  );
}
