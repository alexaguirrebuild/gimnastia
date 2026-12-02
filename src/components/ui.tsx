"use client";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { Icon } from "./icons";
import { Cabecera } from "./Nav";

export const Pagina = ({ titulo, sub, corto, children }: { titulo: string; sub?: string; corto?: string; children: React.ReactNode }) => (
  <>
    <Cabecera titulo={corto ?? titulo} />
    <main className="mx-auto w-full max-w-lg px-4 pt-2 pb-28">
      <h1 className={corto ? "text-3xl font-extrabold" : "sr-only"}>{titulo}</h1>
      {sub && <p className="mt-1 text-suave">{sub}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </main>
  </>
);

export const Cargando = ({ texto = "Cargando…" }: { texto?: string }) => (
  <div role="status" className="space-y-3">
    <span className="sr-only">{texto}</span>
    {[28, 16, 40].map((h) => <div key={h} className="animate-pulse rounded-2xl bg-panel" style={{ height: h * 4 }} />)}
  </div>
);

export const Aviso = ({ tono = "info", children }: { tono?: "info" | "error"; children: React.ReactNode }) => (
  <div role={tono === "error" ? "alert" : "note"} className={`rounded-2xl border p-4 text-sm ${tono === "error" ? "border-mal text-texto" : "border-linea text-suave"}`}>{children}</div>
);

export const SinPlan = () => (
  <div className="card space-y-3">
    <p className="text-lg font-bold">Todavía no tienes plan</p>
    <p className="text-suave">Completa tu perfil y lo generamos con las máquinas de este gimnasio.</p>
    <Link href="/perfil?editar=1" className="btn-1 w-full">Crear mi plan</Link>
  </div>
);

/** Muestra el contenido solo con el plan Premium activo. */
export function SoloPremium({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const app = useApp();
  if (!app) return <Pagina titulo={titulo}><Cargando /></Pagina>;
  if (app.d.premium) return children;
  return (
    <Pagina titulo={titulo}>
      <div className="card entra space-y-4 py-8 text-center">
        <Icon n="candado" className="mx-auto size-14 text-suave" />
        <p className="text-2xl font-extrabold">{titulo} es Premium</p>
        <p className="text-suave">Tu plan actual no incluye las funciones con IA. Actívalo en Configuración para probarlas.</p>
        <Link href="/configuracion" className="btn-1 w-full">Ir a Configuración</Link>
      </div>
    </Pagina>
  );
}
