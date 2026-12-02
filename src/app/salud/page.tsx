"use client";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Aviso, Pagina, SoloPremium } from "@/components/ui";
import { leerSalud, type Salud } from "@/lib/salud";

const CAMPOS = [["pasos", "Pasos", ""], ["fc", "Pulso en reposo", "ppm"], ["kcal", "Energía activa", "kcal"], ["sueno", "Sueño", "h"], ["peso", "Peso", "kg"]] as const;
const EJEMPLO = { pasos: 8421, fc: 58, kcal: 412, sueno: 7.2, peso: 68 };

export default function SaludPage() {
  return <SoloPremium titulo="Salud y reloj"><Contenido /></SoloPremium>;
}

function Contenido() {
  const { d, user, actualizar } = useApp()!;
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const s = d.salud[user.id];
  const guardar = (datos: Partial<Salud>, ejemplo: boolean) => actualizar((x) => ({ salud: { ...x.salud, [user.id]: { ...datos, fecha: Date.now(), ejemplo } as Salud } }));
  function importar(t: string) {
    const r = leerSalud(t);
    if ("error" in r) { setError(r.error!); return; }
    setError("");
    setTexto("");
    guardar(r.datos!, false);
  }
  async function pegar() {
    try { const t = await navigator.clipboard.readText(); setTexto(t); importar(t); } catch { setError("No se ha podido leer el portapapeles. Pega el texto a mano."); }
  }
  return (
    <Pagina titulo="Salud y reloj" sub="Trae a la app lo que mide tu Apple Watch o tu móvil.">
      {s && (
        <section className="card">
          <h2 className="font-bold">{s.ejemplo ? "Datos de ejemplo" : `Actualizado el ${new Date(s.fecha).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })}`}</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            {CAMPOS.filter(([k]) => s[k] !== undefined).map(([k, n, u]) => <div key={k} className="rounded-xl bg-panel-2 p-3"><dd className="text-2xl font-extrabold tabular-nums">{s[k]!.toLocaleString("es")} <span className="text-sm text-suave">{u}</span></dd><dt className="text-sm text-suave">{n}</dt></div>)}
          </dl>
          <button className="mt-3 min-h-11 text-sm text-suave underline" onClick={() => actualizar((x) => { const { [user.id]: _, ...resto } = x.salud; return { salud: resto }; })}>Borrar estos datos</button>
        </section>
      )}
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Apple Salud y Apple Watch</h2>
        <p className="text-suave">Una web no puede leer Apple Salud directamente. Con un atajo del iPhone, tus datos pasan por el portapapeles y no salen del móvil.</p>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>En Atajos, crea uno con «Buscar muestras de salud» para cada dato.</li>
          <li>Añade «Diccionario» con las claves <code>pasos</code>, <code>fc</code>, <code>kcal</code>, <code>sueno</code> (horas) y <code>peso</code>.</li>
          <li>Termina con «Copiar al portapapeles».</li>
          <li>Ejecútalo y vuelve aquí.</li>
        </ol>
        <button className="btn-1 w-full" onClick={pegar}>Pegar mis datos</button>
        <label className="block text-sm text-suave">O pégalos a mano
          <textarea className="campo mt-1 h-20 font-mono text-sm" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder='{"pasos":8421,"fc":58}' />
        </label>
        {texto && <button className="btn-2 w-full" onClick={() => importar(texto)}>Importar</button>}
        {error && <Aviso tono="error">{error}</Aviso>}
      </section>
      <button className="btn-2 w-full" onClick={() => { setError(""); guardar(EJEMPLO, true); }}>Ver con datos de ejemplo</button>
      <Aviso>Tus datos de salud se guardan solo en este dispositivo y no se envían a la IA. La conexión automática necesita una app nativa (HealthKit en iPhone, Health Connect en Android).</Aviso>
    </Pagina>
  );
}
