"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { machineById } from "@/lib/seed";
import { useApp } from "./AppProvider";
import { Aviso, Cargando, Pagina } from "./ui";

export function Checkin({ machineId, minutos }: { machineId: string; minutos: number }) {
  const { user, listo, machines, setEstado } = useApp();
  const [fase, setFase] = useState<"entrando" | "dentro" | "fuera" | "error">("entrando");
  const [error, setError] = useState("");
  const uid = listo ? user?.id : undefined;
  const nombre = machineById.get(machineId)!.nombre;

  useEffect(() => {
    if (!uid) return;
    let vivo = true;
    setEstado(machineId, "ocupada", uid).then(
      () => vivo && setFase("dentro"),
      (e: Error) => { if (vivo) { setError(e.message); setFase("error"); } },
    );
    return () => { vivo = false; };
  }, [uid, machineId, setEstado]);

  const terminar = () => setEstado(machineId, "libre", uid).then(() => setFase("fuera"), (e: Error) => setError(e.message));
  const caducada = fase === "dentro" && machines.get(machineId)?.ocupadaPor !== uid;

  return (
    <Pagina titulo={nombre} sub="Check-in de máquina">
      {fase === "entrando" ? <Cargando texto="Registrando tu llegada…" /> : (
        <div className="card entra space-y-3">
          <p className="text-2xl font-extrabold">{fase === "error" ? "No se ha podido hacer el check-in" : fase === "fuera" || caducada ? "Máquina liberada" : "La máquina es tuya"}</p>
          {fase === "dentro" && !caducada && <>
            <p className="text-suave">Se libera sola a los {minutos} minutos.</p>
            <button className="btn-1 w-full" onClick={terminar}>He terminado</button>
          </>}
          {error && <Aviso tono="error">{error}</Aviso>}
          <Link href="/hoy" className="btn-2 w-full">Ir a mi entrenamiento</Link>
        </div>
      )}
    </Pagina>
  );
}
