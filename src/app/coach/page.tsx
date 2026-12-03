"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Icon } from "@/components/icons";
import { Cabecera } from "@/components/Nav";
import { TarjetaComida, TarjetaDerivar, TarjetaEjercicios, TarjetaMaquina, TarjetaProducto } from "@/components/TarjetasCoach";
import { Cargando } from "@/components/ui";
import { responderLocal, SUGERENCIAS, type RespuestaCoach } from "@/lib/coach";

const CLAVE = "gymmate-coach";

export default function CoachPage() {
  return <Suspense><Coach /></Suspense>;
}

function Coach() {
  const app = useApp();
  const params = useSearchParams();
  const [hilo, setHilo] = useState<RespuestaCoach[]>([]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState<string | null>(null);
  const fin = useRef<HTMLDivElement>(null);
  const lanzada = useRef(false);

  useEffect(() => { try { setHilo(JSON.parse(sessionStorage.getItem(CLAVE) ?? "[]")); } catch { /* sin historial */ } }, []);
  useEffect(() => { try { sessionStorage.setItem(CLAVE, JSON.stringify(hilo.slice(-6))); } catch { /* modo privado */ } }, [hilo]);

  async function preguntar(p: string) {
    if (!app || !p.trim() || pensando) return;
    const { user, plan, sesion } = app;
    setTexto("");
    setPensando(p);
    requestAnimationFrame(() => fin.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    let r: RespuestaCoach;
    try {
      const control = new AbortController();
      const corte = setTimeout(() => control.abort(), 14_000);
      // A la API no va ni el nombre ni la condición médica.
      const perfil = { ...user, nombre: "Socio", condicionMedica: "" };
      const res = await fetch("/api/coach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pregunta: p, perfil, plan, dia: sesion.dia }), signal: control.signal });
      clearTimeout(corte);
      if (!res.ok) throw new Error(String(res.status));
      r = { ...(await res.json()), id: Date.now(), pregunta: p };
    } catch {
      r = responderLocal(p, user, plan, sesion.dia);
    }
    setPensando(null);
    setHilo((h) => [...h, r]);
    requestAnimationFrame(() => fin.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  useEffect(() => {
    const q = params.get("q");
    if (q && app && !lanzada.current) { lanzada.current = true; preguntar(q); }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!app) return <><Cabecera titulo="Coach" /><main className="mx-auto max-w-lg px-4"><Cargando /></main></>;
  const ultimo = hilo.at(-1)?.id;

  return (
    <>
      <Cabecera titulo="Coach" />
      <main className="mx-auto w-full max-w-lg px-4 pb-48">
        {!hilo.length && !pensando && (
          <section className="entra pt-4">
            <h1 className="titular text-6xl">Pregúntame<br />en la sala</h1>
            <p className="mt-3 max-w-[32ch] text-lg text-suave">Te contesto con la máquina de tu gimnasio, qué hacer, qué comer y a quién pedir ayuda.</p>
            <ul className="mt-6 space-y-2">
              {SUGERENCIAS.map((s, i) => (
                <li key={s} className="entra" style={{ animationDelay: `${120 + i * 60}ms` }}>
                  <button onClick={() => preguntar(s)} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl bg-panel px-4 text-left font-semibold transition-transform duration-150 ease-salida active:scale-[0.98]">
                    {s}<Icon n="enviar" className="size-5 shrink-0 text-acento" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="space-y-10 pt-2">
          {hilo.map((r) => {
            let n = 0;
            const vivo = r.id === ultimo;
            return (
              <article key={r.id} className="space-y-3" aria-label={`Respuesta a: ${r.pregunta}`}>
                <h2 className="titular pt-2 text-3xl text-suave">«{r.pregunta}»</h2>
                <p className="entra text-lg leading-snug">{r.texto}</p>
                {r.derivar === "fisio" && <TarjetaDerivar tipo="fisio" i={n++} />}
                {r.machineId && <TarjetaMaquina id={r.machineId} vivo={vivo} i={n++} />}
                {r.ejercicios.length > (r.machineId ? 1 : 0) && <TarjetaEjercicios lista={r.ejercicios} i={n++} />}
                {r.comida && <TarjetaComida c={r.comida} i={n++} />}
                {r.productoId && <TarjetaProducto id={r.productoId} alergias={app.user.alergias} i={n++} />}
                {r.derivar === "entrenador" && <TarjetaDerivar tipo="entrenador" i={n++} />}
                <p className="text-xs text-suave">{r.origen === "ia" ? "Respuesta con IA sobre el catálogo de tu gimnasio." : "Respuesta del catálogo de tu gimnasio."} Orientativo: no sustituye a un profesional.</p>
              </article>
            );
          })}
          {pensando && (
            <div className="space-y-3" role="status">
              <h2 className="titular pt-2 text-3xl text-suave">«{pensando}»</h2>
              <p className="flex items-center gap-2 text-suave"><span className="size-5 animate-spin rounded-full border-[3px] border-acento border-t-transparent" />Buscando en tu sala…</p>
              <div className="aspect-[4/3] animate-pulse rounded-2xl bg-panel" />
            </div>
          )}
          <div ref={fin} />
        </div>
      </main>

      <form onSubmit={(e) => { e.preventDefault(); preguntar(texto); }} className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 bg-gradient-to-t from-suelo via-suelo/95 to-transparent px-4 pt-6 pb-3">
        <div className="mx-auto flex max-w-lg items-center gap-2 rounded-2xl border border-linea bg-panel p-1.5 pl-4 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)]">
          <label className="sr-only" htmlFor="pregunta">Tu pregunta</label>
          <input id="pregunta" value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={300} autoComplete="off" placeholder="Ej.: me molesta el hombro en el press" className="min-h-12 min-w-0 flex-1 bg-transparent text-base placeholder:text-suave focus:outline-none" />
          <button aria-label="Preguntar" disabled={!texto.trim() || !!pensando} className="grid size-12 shrink-0 place-items-center rounded-xl bg-acento text-suelo transition-transform duration-150 ease-salida active:scale-95 disabled:opacity-40"><Icon n="enviar" className="size-6" /></button>
        </div>
      </form>
    </>
  );
}
