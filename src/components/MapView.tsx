"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "./AppProvider";
import { Estado } from "./MachineStatus";

const GymMap3D = dynamic(() => import("./GymMap3D"), { ssr: false, loading: () => <p role="status" className="grid h-full place-items-center text-suave">Cargando el mapa…</p> });

export function MapView({ inicial }: { inicial: string | null }) {
  const { machines, user } = useApp();
  const [id, setId] = useState(inicial);
  const [general, setGeneral] = useState(!!inicial); // al llegar desde Hoy se ve la ruta entera
  const [orden, setOrden] = useState(0);
  const lista = [...machines.values()];
  const objetivo = (id && machines.get(id)) || null;
  const elegir = (x: string) => { setId(x || null); setGeneral(false); setOrden((n) => n + 1); };
  const enfocar = (g: boolean) => { setGeneral(g); setOrden((n) => n + 1); };

  return (
    <main className="fixed inset-x-0 top-0 bottom-[calc(4rem+env(safe-area-inset-bottom))]">
      <h1 className="sr-only">Mapa del gimnasio</h1>
      <GymMap3D machines={lista} objetivo={objetivo} vistaGeneral={general} orden={orden} userId={user?.id} onSelect={elegir} />
      <div className="absolute inset-x-0 top-0 mx-auto flex max-w-lg gap-2 p-3">
        {inicial && <Link href="/hoy" className="btn-2" aria-label="Volver al entrenamiento">←</Link>}
        <select aria-label="Buscar una máquina" className="campo min-w-0 flex-1" value={id ?? ""} onChange={(e) => elegir(e.target.value)}>
          <option value="">Elige una máquina</option>
          {lista.map((m) => <option key={m.id} value={m.id}>{m.nombre} ({m.estado})</option>)}
        </select>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-lg space-y-2 p-3">
        <div className="pointer-events-auto flex justify-end gap-2">
          <button className="btn-2" onClick={() => enfocar(true)}>Ver todo</button>
          {objetivo && <button className="btn-1" onClick={() => enfocar(false)}>Centrar en la máquina</button>}
        </div>
        {objetivo
          ? <div className="card entra pointer-events-auto flex items-center justify-between gap-3"><p className="font-bold">{objetivo.nombre}</p><Estado m={objetivo} userId={user?.id} /></div>
          : <p className="card pointer-events-auto text-sm text-suave">Toca una máquina para ver la ruta. <span className="text-libre">Verde: libre.</span> <span className="text-ocupada">Rojo: ocupada.</span></p>}
      </div>
    </main>
  );
}
