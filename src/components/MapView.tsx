"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { exerciseById, gym, machineById, machines } from "@/lib/seed";

const GymMap3D = dynamic(() => import("./GymMap3D"), { ssr: false, loading: () => <p role="status" className="grid h-full place-items-center text-suave">Cargando el gimnasio…</p> });
export type Vista = "todo" | "maquina" | "dentro";

/** `publico`: versión para incrustar en la web del gimnasio, sin la navegación de la app. */
export function MapView({ inicial, publico = false }: { inicial: string | null; publico?: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(inicial);
  const [vista, setVista] = useState<Vista>("todo"); // al llegar desde un ejercicio se ve la ruta entera
  const [orden, setOrden] = useState(0);
  const objetivo = (id && machineById.get(id)) || null;
  const enfocar = (v: Vista) => { setVista(v); setOrden((n) => n + 1); };
  const elegir = (x: string) => { setId(x || null); enfocar(x ? "maquina" : "todo"); };

  return (
    <main className={`fixed inset-x-0 top-0 ${publico ? "bottom-0" : "bottom-[calc(4rem+env(safe-area-inset-bottom))]"}`}>
      <h1 className="sr-only">{gym.nombre} en 3D</h1>
      <GymMap3D objetivo={objetivo} vista={vista} orden={orden} conRuta={!publico} onSelect={elegir} />
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-lg space-y-2 p-3">
        <div className="pointer-events-auto flex gap-2">
          {!publico && <button className="btn-2" aria-label="Volver" onClick={() => (inicial ? router.back() : router.push("/"))}>←</button>}
          <select aria-label="Buscar una máquina" className="campo min-w-0 flex-1" value={id ?? ""} onChange={(e) => elegir(e.target.value)}>
            <option value="">{gym.nombre}: {machines.length} máquinas</option>
            {gym.zonas.map((z) => <optgroup key={z.id} label={z.nombre}>{machines.filter((m) => m.zona === z.id).map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}</optgroup>)}
          </select>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-lg space-y-2 p-3">
        <div className="pointer-events-auto flex flex-wrap justify-end gap-2">
          <button className={vista === "todo" ? "btn-1" : "btn-2"} onClick={() => enfocar("todo")}>Plano</button>
          <button className={vista === "dentro" ? "btn-1" : "btn-2"} onClick={() => enfocar("dentro")}>Por dentro</button>
          {objetivo && <button className={vista === "maquina" ? "btn-1" : "btn-2"} onClick={() => enfocar("maquina")}>Máquina</button>}
        </div>
        {objetivo
          ? <div key={objetivo.id} className="card entra pointer-events-auto"><p className="font-bold">{objetivo.nombre}</p><p className="text-sm text-suave">{objetivo.ejercicios.map((e) => exerciseById.get(e)!.nombre).join(", ")}</p></div>
          : <p className="card pointer-events-auto text-sm text-suave">Arrastra para moverte y toca una máquina para saber qué se entrena.</p>}
      </div>
    </main>
  );
}
