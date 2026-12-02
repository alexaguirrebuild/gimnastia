import Link from "next/link";

export const Pagina = ({ titulo, sub, children }: { titulo: string; sub?: string; children: React.ReactNode }) => (
  <main className="mx-auto w-full max-w-lg px-4 pt-6 pb-28">
    <h1 className="text-3xl font-extrabold">{titulo}</h1>
    {sub && <p className="mt-1 text-suave">{sub}</p>}
    <div className="mt-5 space-y-4">{children}</div>
  </main>
);

export const Cargando = ({ texto = "Cargando…" }: { texto?: string }) => (
  <div role="status" className="space-y-3">
    <span className="sr-only">{texto}</span>
    {[28, 16, 40].map((h) => <div key={h} className="animate-pulse rounded-2xl bg-panel" style={{ height: h * 4 }} />)}
  </div>
);

export const Aviso = ({ tono = "info", children }: { tono?: "info" | "error"; children: React.ReactNode }) => (
  <div role={tono === "error" ? "alert" : "note"} className={`rounded-2xl border p-4 text-sm ${tono === "error" ? "border-ocupada text-texto" : "border-linea text-suave"}`}>{children}</div>
);

export const SinPlan = () => (
  <div className="card space-y-3">
    <p className="text-lg font-bold">Todavía no tienes plan</p>
    <p className="text-suave">Completa tu perfil y lo generamos con las máquinas de este gimnasio.</p>
    <Link href="/perfil" className="btn-1 w-full">Crear mi plan</Link>
  </div>
);
