"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Aviso, Cargando, Pagina } from "@/components/ui";
import { DatasetSchema, MIN_REPS, VACIO } from "@/lib/referencia";

const EJ = [["sentadilla", "Sentadilla"], ["curl", "Curl de bíceps"]] as const;

export default function EntrenadorPage() {
  const app = useApp();
  const [error, setError] = useState("");
  const [borrar, setBorrar] = useState(false);
  if (!app) return <Pagina titulo="Entrenador"><Cargando /></Pagina>;
  const { referencias, d, actualizar } = app;
  const locales = d.referencias.sentadilla.length + d.referencias.curl.length;

  function exportar() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(referencias)], { type: "application/json" }));
    a.download = "referencias.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  async function importar(f?: File) {
    if (!f) return;
    try {
      const r = DatasetSchema.safeParse(JSON.parse(await f.text()));
      if (!r.success) throw new Error();
      setError("");
      actualizar((x) => ({ referencias: { sentadilla: [...x.referencias.sentadilla, ...r.data.sentadilla], curl: [...x.referencias.curl, ...r.data.curl] } }));
    } catch { setError("El archivo no es una referencia válida."); }
  }
  return (
    <Pagina titulo="Técnica de referencia" corto="Entrenador" sub="Graba repeticiones perfectas: la app compara a los socios con ellas.">
      {EJ.map(([id, nombre]) => {
        const n = referencias[id].length;
        return (
          <section key={id} className="card space-y-3">
            <h2 className="text-xl font-bold">{nombre}</h2>
            <p className="text-suave">{n} repeticiones grabadas. {n >= MIN_REPS ? "Referencia activa." : `Faltan ${MIN_REPS - n} para activarla.`}</p>
            <Link href={`/entrenador/${id}`} className="btn-1 w-full">Grabar {nombre.toLowerCase()}</Link>
          </section>
        );
      })}
      {error && <Aviso tono="error">{error}</Aviso>}
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Base de datos</h2>
        <p className="text-sm text-suave">Las grabaciones se quedan en este dispositivo. Para dárselas a todos los socios, exporta y sustituye <code>src/data/referencias.json</code> en el repositorio.</p>
        <button className="btn-2 w-full" onClick={exportar}>Exportar referencias.json</button>
        <label className="btn-2 w-full cursor-pointer focus-within:outline-3 focus-within:outline-acento">Importar<input type="file" accept="application/json" className="sr-only" onChange={(e) => { importar(e.target.files?.[0]); e.target.value = ""; }} /></label>
        {locales > 0 && (borrar
          ? <button className="btn w-full bg-mal text-suelo" onClick={() => { actualizar(() => ({ referencias: VACIO })); setBorrar(false); }}>Confirmar: borrar {locales} grabaciones</button>
          : <button className="btn w-full text-suave" onClick={() => setBorrar(true)}>Borrar las de este dispositivo</button>)}
      </section>
    </Pagina>
  );
}
