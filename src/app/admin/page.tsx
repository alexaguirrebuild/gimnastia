"use client";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { api, useApp } from "@/components/AppProvider";
import { HeatMap } from "@/components/HeatMap";
import { Aviso } from "@/components/ui";
import { gym } from "@/lib/seed";
import type { Machine, MachineState } from "@/lib/types";

export default function AdminPage() {
  const { machines, setEstado, aplicarEstados, sinConexion } = useApp();
  const [error, setError] = useState("");
  const [qr, setQr] = useState<Machine | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lista = [...machines.values()];
  const ocupadas = lista.filter((m) => m.estado === "ocupada").length;

  useEffect(() => { if (qr) dialog.current?.showModal(); }, [qr]);
  const hacer = async (f: () => Promise<void>) => { setError(""); try { await f(); } catch (e) { setError((e as Error).message); } };
  const simular = (modo: "punta" | "vaciar") => hacer(async () => aplicarEstados((await api<{ machines: MachineState[] }>("/api/simulate", { modo })).machines));

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">{gym.nombre}</h1>
          <p className="text-suave">{ocupadas} de {lista.length} máquinas ocupadas</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-1" onClick={() => simular("punta")}>Simular hora punta</button>
          <button className="btn-2" onClick={() => simular("vaciar")}>Liberar todas</button>
        </div>
      </header>
      {sinConexion && <Aviso tono="error">Sin conexión con el servidor.</Aviso>}
      {error && <Aviso tono="error">{error}</Aviso>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="card lg:sticky lg:top-4 lg:order-2">
          <h2 className="mb-3 text-lg font-bold">Uso de las máquinas</h2>
          <HeatMap machines={lista} />
        </section>
        <div className="space-y-5">
          {gym.zonas.map((z) => (
            <section key={z.id} className="card">
              <h2 className="text-lg font-bold">{z.nombre}</h2>
              <ul className="divide-y divide-linea">
                {lista.filter((m) => m.zona === z.id).map((m) => {
                  const on = m.estado === "ocupada";
                  return (
                    <li key={m.id} className="flex items-center gap-3 py-2">
                      <span className="min-w-0 flex-1"><span className="block font-semibold">{m.nombre}</span><span className="text-sm text-suave tabular-nums">{m.usos} usos</span></span>
                      <button className="chip" onClick={() => setQr(m)} aria-label={`Código QR de ${m.nombre}`}>QR</button>
                      <button role="switch" aria-checked={on} aria-label={`${m.nombre} ocupada`} onClick={() => hacer(() => setEstado(m.id, on ? "libre" : "ocupada"))} className="flex min-h-11 w-32 items-center justify-end gap-2 text-sm font-bold">
                        <span className={on ? "text-ocupada" : "text-libre"}>{on ? "Ocupada" : "Libre"}</span>
                        <span className={`flex h-7 w-12 rounded-full p-1 transition-colors ${on ? "bg-ocupada" : "bg-libre"}`}><span className={`size-5 rounded-full bg-white transition-transform duration-200 ease-salida ${on ? "translate-x-5" : ""}`} /></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <dialog ref={dialog} onClose={() => setQr(null)} className="m-auto rounded-2xl bg-panel p-6 text-center text-texto backdrop:bg-black/70">
        {qr && (
          <>
            <h2 className="mb-4 text-xl font-bold">{qr.nombre}</h2>
            <div className="inline-block rounded-xl bg-white p-4"><QRCodeSVG value={`${location.origin}/checkin/${qr.id}`} size={220} /></div>
            <p className="mt-3 text-sm break-all text-suave">{location.origin}/checkin/{qr.id}</p>
            {location.hostname === "localhost" && <p className="mt-2 max-w-64 text-sm text-ocupada">Abre /admin con la IP del ordenador para que el móvil pueda leer este QR.</p>}
            <button className="btn-2 mt-4 w-full" onClick={() => dialog.current?.close()}>Cerrar</button>
          </>
        )}
      </dialog>
    </main>
  );
}
